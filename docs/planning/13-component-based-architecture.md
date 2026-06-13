# 13 — Component-Based Architecture (SAP-Style Extensibility)

**Status:** Foundation — Week 1 start  
**Builds on:** [12-microservices-java-sp-architecture.md](./12-microservices-java-sp-architecture.md)  
**Principle:** Start with **composable business components**; evolve to **configuration + hooks** like SAP FS-RI / INSIS

---

## Why component-based (not just microservices)

Microservices answer *deployment*. Components answer *product composition*.

SAP FS-RI, INSIS, and Guidewire RM are sold as **installable/configurable components**:

| SAP / INSIS concept | APEX FS-AI equivalent |
|---------------------|----------------------|
| Business Function (BF) | **Business Component** (`treaty`, `cession`, `claims`) |
| IMG / Customizing | **Configuration Engine** (`platform.configuration_entries`) |
| BAdI / User Exit | **Hook Point** (`HookRegistry` + SPI implementations) |
| Enhancement spot | **Extension module** (tenant JAR or SP override) |
| Client (mandant) | **Tenant** |
| Company code | **Company** |
| Plant / branch | **Branch** |

**Week 1:** Component registry + configuration tables + kernel SPI.  
**Phase A exit:** Treaty component fully wired.  
**Phase C+:** Customer-specific hooks without core fork.

---

## Architecture layers

```mermaid
flowchart TB
    subgraph presentation [Presentation Layer]
        UI[React SPA + MUI]
        GW[API Gateway]
    end

    subgraph composition [Composition Layer — platform-kernel]
        CR[Component Registry]
        CE[Configuration Engine]
        HR[Hook Registry]
        EB[Domain Event Bus]
    end

    subgraph business [Business Components — deployable units]
        C1[tenant-component]
        C2[master-data-component]
        C3[treaty-component]
        C4[cession-component]
        C5[claims-component]
        C6[accounting-component]
        C7[workflow-component]
    end

    subgraph technical [Technical Components]
        T1[security-component]
        T2[document-component]
        T3[integration-component]
        T4[ai-component Python]
    end

    subgraph data [Data + Rules Layer]
        PG[(PostgreSQL schemas + SPs)]
        WF[Camunda 8]
    end

    UI --> GW
    GW --> business
    business --> composition
    composition --> PG
    C7 --> WF
    business --> PG
```

---

## Component taxonomy

### Business components (RI domain)

| Component ID | Service | Schema | SAP FS-RI area |
|--------------|---------|--------|----------------|
| `apex.tenant` | tenant-service | `platform` | Client / company |
| `apex.master-data` | master-data-service | `master` | Business partner |
| `apex.treaty` | treaty-service | `treaty` | Treaty management |
| `apex.cession` | cession-service | `cession` | Automatic cession |
| `apex.policy-integration` | policy-integration-service | `policy` | Policy link |
| `apex.claims` | claims-service | `claims` | Claim recoveries |
| `apex.accounting` | accounting-service | `accounting` | RI accounting |
| `apex.workflow` | workflow-service | `workflow` | Approvals |

### Technical components

| Component ID | Purpose |
|--------------|---------|
| `apex.security` | JWT, RLS context, audit |
| `apex.document` | Blob metadata |
| `apex.integration` | INSIS, finance adapters |
| `apex.ai` | Python assistant (read-only) |

---

## Component contract (Java SPI)

Every component implements `ApexComponent`:

```java
public interface ApexComponent {
    ComponentDescriptor descriptor();
    void onLoad(ComponentContext ctx);
    void onEnable(TenantScope scope);
    void onDisable(TenantScope scope);
    Collection<HookPoint> hookPoints();
    Collection<ConfigurationKey> configurationKeys();
}
```

### Component manifest (`component.yaml` per service)

```yaml
id: apex.treaty
version: 10.1.0
name: Treaty Management
type: BUSINESS
dependencies:
  - apex.tenant
  - apex.master-data
  - apex.workflow
schemas:
  - treaty
storedProcedures:
  - treaty.sp_validate_treaty
  - treaty.sp_activate_treaty
hooks:
  - treaty.before-validate
  - treaty.after-activate
configuration:
  - key: treaty.reference.pattern
    scope: TENANT
    default: "{COMPANY}/{TYPE}/{LOB}/{YEAR}"
  - key: treaty.activation.requires-checker
    scope: TENANT
    default: true
```

---

## Configuration engine (SAP customizing model)

### Scopes (hierarchy)

```
GLOBAL → TENANT → COMPANY → BRANCH → COMPONENT
```

Child overrides parent. Resolved at runtime by `ConfigurationResolver`.

### Storage

```sql
platform.configuration_entries (
    tenant_id, company_id, branch_id,
    component_id, config_key,
    value_json, effective_from, effective_to
)
```

### Examples (future tenant customizing)

| Key | Scope | Example value |
|-----|-------|---------------|
| `cession.motor.qs.default-rate` | TENANT | `40.0` |
| `treaty.reference.pattern` | COMPANY | `ADNIC/{TYPE}/{LOB}/{YEAR}` |
| `accounting.finance.adapter` | TENANT | `oracle-fusion` |
| `workflow.treaty.checker-role` | TENANT | `RI_CHECKER` |

---

## Hook points (SAP BAdI equivalent)

### Lifecycle

1. **Define** hook in component manifest (`treaty.before-validate`)
2. **Register** implementation in `platform.hook_registrations` (tenant-specific)
3. **Invoke** via `HookExecutor` before/after core SP call

### Hook types

| Type | When | Example |
|------|------|---------|
| `BEFORE_VALIDATE` | Pre-SP | Custom ADNIC motor rules |
| `AFTER_CALCULATE` | Post-cession SP | External rating check |
| `BEFORE_POST` | Pre-accounting SP | Finance validation |
| `ON_EVENT` | Domain event | Notify data lake |

### Implementation options (phased)

| Phase | Mechanism |
|-------|-----------|
| **W1–W6** | Hook SPI + no-op default; registry tables |
| **Phase B** | Java `@Hook` beans per tenant (classpath) |
| **Enterprise** | Tenant-uploaded SP wrapper or sandboxed script |

**Rule:** Core stored procedure remains source of truth; hooks **wrap** never replace ACID path without audit.

---

## Component ↔ microservice mapping

One **deployable microservice** hosts one **primary business component** (+ technical cross-cuts from `platform-common`).

```
services/treaty-service/
├── component.yaml          ← manifest
├── src/.../TreatyComponent.java  ← implements ApexComponent
└── db/migration/           ← Flyway owns treaty schema
```

Services discover each other via **component dependencies** in registry, not hardcoded URLs (config-driven routing in gateway).

---

## Domain events (loose coupling)

```java
record TreatyActivatedEvent(UUID tenantId, UUID treatyId, String reference) {}
```

Published to outbox → Redis Streams. Subscribers: accounting, document, analytics.

Enables SAP-style **posting interfaces** without synchronous coupling.

---

## Phase roadmap for configurability

| Phase | Capability |
|-------|------------|
| **W1** | Component registry DB + kernel SPI + tenant config tables |
| **W2–W3** | Treaty + master-data components; reference pattern config |
| **W4** | Workflow component; checker role config |
| **W6** | Configuration UI (admin screen) |
| **Phase B** | Cession rule config per LOB |
| **Phase C** | Finance adapter config + posting hooks |
| **Enterprise** | Custom hook JAR upload, SP extension schema |

---

## Repository layout

```
CoverIS/
├── platform-kernel/          # Component SPI, config, hooks, events
├── platform-common/          # Security, audit, SP executor, API base
├── services/
│   ├── api-gateway/
│   ├── tenant-service/       # apex.tenant — W1
│   └── ...
├── database/
│   └── flyway/               # Cross-schema bootstrap
├── camunda/processes/
└── docs/planning/
```

---

## Decision record

### DEC-008: Component-based architecture with SAP-style extensibility path

- **Date:** 2026-06-13
- **Choice:** Component registry + configuration engine + hook SPI from Week 1
- **Rationale:** Product must evolve from fixed RI to tenant-configurable platform like SAP/INSIS
- **Impact:** `platform-kernel` module; `platform.components` tables in Flyway W1
