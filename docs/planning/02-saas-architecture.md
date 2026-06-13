# 02 — SaaS Architecture (Camunda-centric)

## Architecture principles

1. **Multi-tenant by design** — every request carries `tenant_id`; no cross-tenant data access.
2. **Workflow externalized** — business approvals run in **Camunda 8**, not ad-hoc `if/else` in API code.
3. **Core services stateless** — **Java Spring Boot** microservices; session in JWT; calculations in **PostgreSQL SPs**; long-running work in Camunda.
4. **Tenant-configurable** — treaty rules, email templates, finance mappings per tenant.
5. **API-first** — policy admin and finance are integration consumers, not embedded monoliths.

---

## High-level topology

```mermaid
flowchart TB
    subgraph tenants [Tenant Users]
        T1[Carrier A]
        T2[Carrier B]
    end

    subgraph edge [Edge Layer]
        CDN[CDN / Static UI]
        GW[API Gateway + WAF]
        IDP[Identity Provider\nAzure AD / Keycloak]
    end

    subgraph apex [APEX FS-AI SaaS Platform]
        UI[React SPA\nMaterial UI]
        GW2[API Gateway\nSpring Cloud Gateway]
        SVC[Domain Microservices\nJava Spring Boot]
        AI[ai-service\nPython only]
        WF[Camunda 8\nZeebe Broker]
        OPR[Operate + Tasklist]
        WORK[Zeebe Workers\nJava Spring Zeebe]
    end

    subgraph data [Data Plane — per-tenant isolated]
        PG[(PostgreSQL\nRLS + tenant_id)]
        REDIS[(Redis\nCache + sessions)]
        BLOB[(Object Storage\nDocuments / bordereaux)]
        AUD[(Audit Log)]
    end

    subgraph integrations [Tenant Integrations]
        PA[Policy Admin\nCIMS / INSIS API]
        FI[Finance\nOracle / SAP FI]
        LAKE[Analytics\nAzure / Snowflake]
        MAIL[Email\nSMTP / Graph]
    end

    T1 & T2 --> CDN --> UI
    UI --> GW --> GW2
    GW2 --> SVC & AI
    GW2 --> IDP
    SVC --> PG & REDIS & BLOB
    SVC --> WF
    WF --> WORK
    WORK --> SVC
    WORK --> PG
    OPR --> WF
    UI --> OPR
    SVC --> PA & FI & LAKE & MAIL
    SVC --> AUD
```

---

## Multi-tenancy model

### Recommended: **Shared database, row-level isolation**

| Aspect | Approach |
|--------|----------|
| Tenant key | `tenant_id` UUID on every business table |
| Enforcement | PostgreSQL **Row Level Security (RLS)** policies |
| API | JWT claim `tenant_id` injected into DB session |
| Camunda | **Tenant tag** on process instances + correlation keys |
| Storage | Prefix per tenant: `s3://apex-fs-ai/{tenant_id}/documents/` |
| Config | `tenant_settings` table (currency default, finance endpoint, feature flags) |

### Enterprise option (later)

- Dedicated schema per tenant (`tenant_abc.treaties`)
- Or dedicated database for regulated carriers

### Tenant onboarding flow

```mermaid
sequenceDiagram
    participant Admin as Platform Admin
    participant Prov as Provisioning API
    participant DB as PostgreSQL
    participant Cam as Camunda
    participant IDP as Identity Provider

    Admin->>Prov: Create tenant (name, tier, admin email)
    Prov->>DB: Insert tenant + RLS policies + seed roles
    Prov->>IDP: Create tenant realm / group
    Prov->>Cam: Deploy tenant-scoped process definitions
    Prov->>Admin: Tenant URL + admin credentials
```

---

## Camunda 8 placement

| Component | Role |
|-----------|------|
| **Zeebe** | Workflow engine — treaty activation, UW approval, month close, cash call |
| **Operate** | Ops monitoring — stuck processes, incident management |
| **Tasklist** | Human tasks — checker approval, finance review |
| **Workers** | Job workers calling Core API / DB (cession calc, FT posting) |

### Why Camunda 8 (not embedded state machines)

- BRD requires **maker-checker**, **UW approval**, **finance approval**, **batch gates** (burning cost simulation before run)
- SaaS needs **visible workflow** per tenant for support and audit
- BPMN is business-readable for reinsurance SMEs
- Horizontal scale of workers independent of API

### Workflow ↔ domain boundary

```
┌─────────────────────────────────────────────────────────┐
│  Camunda (orchestration)                                 │
│  WHEN to approve, WHO approves, WHAT happens on reject   │
├─────────────────────────────────────────────────────────┤
│  Core API (domain logic)                                 │
│  HOW to calculate cession, WHAT amounts, validations     │
├─────────────────────────────────────────────────────────┤
│  PostgreSQL (state)                                      │
│  Treaty, cession register, financial transactions        │
└─────────────────────────────────────────────────────────┘
```

---

## Service decomposition (SaaS microservices — logical)

| Service | Responsibility | Database |
|---------|----------------|----------|
| **tenant-service** | Onboarding, billing hooks, feature flags | `tenants` |
| **master-data-service** | Reinsurers, brokers, security list | `reinsurers`, `brokers` |
| **treaty-service** | Treaty CRUD, consistency validation | `treaties`, `layers` |
| **cession-service** | Policy/claim ceding engine | `cessions`, `recoveries` |
| **accounting-service** | FT table, commissions, closings | `financial_transactions` |
| **document-service** | Slips, bordereaux, SoA PDF | Blob + metadata |
| **integration-service** | Policy admin + finance adapters | `integration_log` |
| **workflow-service** | Camunda client, task completion API | Camunda only |

**MVP:** monolithic FastAPI with modular packages; split services in Phase C when load demands.

---

## Security architecture

| Layer | Control |
|-------|---------|
| Authentication | OIDC (Azure AD / Keycloak) |
| Authorization | RBAC: `RI_ANALYST`, `RI_CHECKER`, `UW_APPROVER`, `FINANCE`, `TENANT_ADMIN` |
| Tenant isolation | JWT `tenant_id` + RLS |
| Camunda tasks | Task assignment by role + tenant |
| Audit | Immutable `audit_events` (who, what, tenant, correlation_id) |
| Secrets | Vault / Azure Key Vault per tenant finance credentials |

---

## Deployment (SaaS)

| Environment | Purpose |
|-------------|---------|
| `dev` | Shared, synthetic tenants |
| `staging` | Pre-prod, Camunda test cluster |
| `prod` | Multi-AZ, per-region option |

Suggested stack:

- **Kubernetes** (AKS / EKS) — API, workers, Camunda operators
- **Managed PostgreSQL** — RDS / Azure Database
- **Camunda 8 SaaS** or self-hosted Zeebe cluster
- **Terraform** — tenant-agnostic infra; Helm for app

---

## Integration architecture (per tenant)

```mermaid
flowchart LR
    subgraph apex [APEX FS-AI Tenant]
        API[Core API]
        ADP[Integration Adapter]
    end

    subgraph tenant_systems [Tenant Systems]
        INSIS[Policy Admin\nINSIS / CIMS]
        OF[Finance\nOracle FI]
        BI[Power BI / Lake]
    end

    API --> ADP
    ADP -->|REST / message| INSIS
    ADP -->|FT export| OF
    API -->|CDC / batch| BI
```

Each tenant configures adapter endpoints in `tenant_integrations` — no hardcoded ADNIC paths in code.
