# 12 — Microservices + Java + Stored Procedures Architecture

**Status:** Approved architecture pivot (2026-06-13)  
**Supersedes:** Python FastAPI modular monolith (`core-api/`) in docs 02–03  
**Python scope:** **AI services only** — all RI domain logic runs on Java + PostgreSQL

---

## Executive summary

APEX FS-AI moves to an **enterprise microservices** platform aligned with SAP FS-RI, INSIS, and SICS patterns:

| Layer | Technology |
|-------|------------|
| **Domain APIs** | **Java 21 + Spring Boot 3.4** (one deployable per bounded context) |
| **Business logic (heavy)** | **PostgreSQL 16 stored procedures** (PL/pgSQL) |
| **Workflow** | **Camunda 8** + **Spring Zeebe** workers (Java) |
| **Frontend** | React + TypeScript + Material UI |
| **AI** | **Python 3.13** (isolated `ai-service` only) |
| **Data** | PostgreSQL RLS multi-tenant + Redis cache |

This matches how large insurance cores keep **financial correctness in the database** while services orchestrate transactions, workflows, and integrations.

---

## Why Spring Boot (validated)

| Criterion | Spring Boot 3.4 | Alternatives |
|-----------|-----------------|--------------|
| SAP FS-RI / enterprise RI shops | Industry default for insurance cores | Quarkus (faster startup, smaller team on Camunda) |
| Camunda 8 integration | **Official Spring Zeebe SDK** | Micronaut (lighter, less RI ecosystem) |
| Stored procedure calling | `JdbcTemplate`, `@Procedure`, native queries | Same in Quarkus |
| Multi-tenant SaaS patterns | Spring Security OAuth2, filters, observability | Comparable |
| INSIS / carrier integration | SOAP/REST, JMS, batch — mature Spring stack | Python weak here |
| Team + AI codegen quality | Vast examples for RI, Camunda, Flyway | Python better for AI only |
| Kubernetes / cloud-native | Spring Boot 3 + GraalVM optional | Quarkus wins on cold start |

**Decision: Spring Boot 3.4 on Java 21 LTS** for all domain microservices.

**Not using Python for:** treaty, cession, claims, accounting, master data, or Camunda workers.

---

## Why stored procedures (validated)

SAP FS-RI and INSIS-style systems centralize **calculation and posting rules** close to data:

| Put in PostgreSQL SP | Keep in Java service |
|----------------------|----------------------|
| Cession % / premium split | HTTP API, auth, validation DTOs |
| Treaty consistency checks | Camunda process start / correlate |
| Commission / profit commission calc | INSIS / finance adapter calls |
| Financial posting double-entry | Document upload orchestration |
| Bordereaux aggregation SQL | Event publishing |
| Multi-step ACID transactions | Saga compensation *signals* |

**Pattern:** Service sets `app.tenant_id` → calls `treaty.sp_validate_treaty(...)` → maps result to API response.

**Migrations:** **Flyway** (Java services) — versioned SQL for tables, RLS, and procedures.  
**Deprecated:** Alembic / SQLAlchemy for domain (removed from stack).

---

## Python — AI only

| Service | Language | Responsibility |
|---------|----------|----------------|
| `ai-service` | **Python 3.13** | Voice assistant, RAG over BRD/docs, treaty Q&A, anomaly hints |
| All other services | **Java** | RI domain |

`ai-service` **never** writes business data directly. It calls domain APIs or read-only views.

```
React UI ──► ai-service (Python) ──► read APIs / vector store
                │
                └── no direct INSERT to treaty/cession tables
```

---

## Microservice map (SAP FS-RI bounded contexts)

```mermaid
flowchart TB
    subgraph edge [Edge]
        GW[API Gateway\nSpring Cloud Gateway]
        IDP[Keycloak / Entra ID]
    end

    subgraph ui [Presentation]
        SPA[React SPA\nMaterial UI]
    end

    subgraph domain [Domain Microservices — Java]
        TEN[tenant-service]
        MD[master-data-service]
        TR[treaty-service]
        CS[cession-service]
        PL[policy-integration-service]
        CL[claims-service]
        AC[accounting-service]
        WF[workflow-service]
        DOC[document-service]
    end

    subgraph ai [AI — Python only]
        AI[ai-service]
    end

    subgraph camunda [Camunda 8]
        ZB[Zeebe]
        OP[Operate]
        TL[Tasklist]
    end

    subgraph data [Data Plane]
        PG[(PostgreSQL 16\nschemas + SPs + RLS)]
        RD[(Redis)]
        BL[(Blob Storage)]
    end

    SPA --> GW
    GW --> IDP
    GW --> TEN & MD & TR & CS & PL & CL & AC & WF & DOC & AI
    TR & CS & CL & AC --> PG
    WF --> ZB
    ZB --> WF
    WF --> TR & AC
    SPA --> TL
    DOC --> BL
    domain --> RD
```

### Service catalogue

| Service | Port (dev) | Schema | SAP FS-RI module |
|---------|------------|--------|------------------|
| `api-gateway` | 8080 | — | Entry point |
| `tenant-service` | 8081 | `platform` | Company / branch / tenant |
| `master-data-service` | 8082 | `master` | Reinsurer, broker, cedant, LOB |
| `treaty-service` | 8083 | `treaty` | Treaty, layers, clauses, commissions |
| `cession-service` | 8084 | `cession` | Auto cession, allocation |
| `policy-integration-service` | 8085 | `policy` | INSIS side-by-side mirror |
| `claims-service` | 8086 | `claims` | Claims, reserves, recoveries |
| `accounting-service` | 8087 | `accounting` | RI accounting, bordereaux, cash call |
| `workflow-service` | 8088 | `workflow` | Process registry, Zeebe workers |
| `document-service` | 8089 | `document` | Treaty docs metadata |
| `ai-service` | 8090 | `ai` (vectors only) | Assistant, RAG |

---

## PostgreSQL layout

Single cluster, **schema per bounded context**, shared RLS pattern:

```sql
-- Session context (set by every Java service per request)
SET app.tenant_id = '<uuid>';
SET app.user_id   = '<uuid>';

-- Schemas
CREATE SCHEMA platform;   -- tenants, companies, branches, users
CREATE SCHEMA master;     -- reinsurer, broker, cedant, lob, currency
CREATE SCHEMA treaty;     -- treaty, layer, section, clause, commission rules
CREATE SCHEMA policy;     -- policy mirror, ri_policy_condition
CREATE SCHEMA cession;    -- cession, cession_detail, allocation
CREATE SCHEMA claims;     -- claim, reserve, recovery, cash_call
CREATE SCHEMA accounting; -- accounting_entry, invoice, settlement
CREATE SCHEMA workflow;   -- workflow_instance, approval_task, history
```

### Stored procedure naming

```
{schema}.sp_{action}_{entity}

Examples:
  treaty.sp_validate_treaty(p_tenant_id, p_treaty_id) → JSONB result
  cession.sp_calculate_cession(p_tenant_id, p_policy_id, p_simulate) → refcursor
  accounting.sp_post_provisional_premium(...)
```

### RLS (unchanged principle)

Every business table: `tenant_id` + RLS policy using `current_setting('app.tenant_id')`.

Java: `TenantContextFilter` → `Connection.setClientInfo` or `SET LOCAL` via `TransactionTemplate`.

---

## Java service internal structure (per microservice)

```
services/treaty-service/
├── src/main/java/com/apexfsai/treaty/
│   ├── TreatyServiceApplication.java
│   ├── api/              # REST controllers, OpenAPI
│   ├── application/      # Use cases (thin — delegate to SP or repo)
│   ├── domain/           # Entities, value objects (read models)
│   ├── infrastructure/
│   │   ├── persistence/  # JPA + StoredProcedureRepository
│   │   ├── camunda/      # Job workers (if local to service)
│   │   └── config/
│   └── security/         # JWT resource server, tenant filter
├── src/main/resources/
│   ├── application.yml
│   └── db/migration/     # Flyway: V001__treaty_schema.sql, V002__sp_validate.sql
└── src/test/java/        # JUnit 5 + Testcontainers PostgreSQL
```

**Shared library:** `platform-common` (tenant context, audit columns, error codes, OpenAPI base).

---

## Camunda integration (Java workers)

| Component | Owner |
|-----------|-------|
| BPMN files | `workflow-service` + `camunda/processes/` |
| Zeebe workers | **Java** Spring Zeebe (`@JobWorker`) |
| Human tasks | Tasklist (embed in React) |
| Process variables | Always include `tenantId`, `businessKey` |

Example worker (treaty activation):

```
Job: validate-treaty
  → workflow-service calls treaty-service internal API
  → treaty-service calls treaty.sp_validate_treaty(...)
  → return { valid: true/false, errors: [] }
```

**No Python workers** for RI workflows.

---

## Event-driven integration

| Pattern | Use |
|---------|-----|
| **Outbox table** | Each service publishes domain events after commit |
| **Redis Streams** or **RabbitMQ** (Phase B+) | Async between services |
| **Camunda messages** | Cross-service workflow correlation |

Week 1: synchronous REST between services + shared DB schemas acceptable.  
Phase B+: tighten to outbox + events for cession → accounting.

---

## Repository structure (target)

```
APEX-FS-AI/CoverIS/
├── docs/planning/
├── frontend/                    # React + MUI
├── services/
│   ├── api-gateway/
│   ├── tenant-service/
│   ├── master-data-service/
│   ├── treaty-service/
│   ├── cession-service/
│   ├── policy-integration-service/
│   ├── claims-service/
│   ├── accounting-service/
│   ├── workflow-service/
│   ├── document-service/
│   └── ai-service/              # Python ONLY
├── platform-common/             # Java shared lib
├── database/
│   ├── flyway/                  # Cross-schema bootstrap (optional)
│   └── diagrams/
├── camunda/
│   └── processes/
├── docker-compose.yml
├── docker-compose.microservices.yml
└── reinsurance-backend/         # DEPRECATED — retire after W1
```

---

## Week 1 (revised under new architecture)

| # | Deliverable | Stack |
|---|-------------|-------|
| D1 | docker-compose: PG, Redis, Zeebe, Operate, Tasklist | Compose |
| D2 | `platform-common` + `tenant-service` + `api-gateway` | Spring Boot |
| D3 | RLS + Flyway migrations + tenant middleware | PostgreSQL + Java |
| D4 | Full domain schema + core SPs (validate tenant, seed treaty) | Flyway SQL |
| D5 | `treaty-approval.bpmn` + Java Zeebe worker in `workflow-service` | Camunda + Java |
| D6 | Seed data via Flyway + `platform.sp_seed_demo` | SQL |
| D7 | JUnit + Testcontainers, >80% on tenant-service | Java |
| D8 | Week 1 docs + Mermaid diagrams | Markdown |

**Week 1 does NOT build all 10 microservices** — it builds the **platform skeleton** + **tenant** + **workflow** + **database foundation**. Treaty/cession services follow W2–W3.

---

## Risks

| Risk | Mitigation |
|------|------------|
| SP debugging harder than Java | Structured `RAISE EXCEPTION` codes; integration tests per SP |
| Shared DB vs pure microservices | Schema ownership per service; no cross-schema writes except via API/SP |
| Java build time vs Python | Maven parallel modules; only build changed service in CI |
| AI agent generates Java slower | Shared `platform-common` templates; codegen per service pattern |
| Camunda + 10 services ops complexity | docker-compose profiles; K8s Helm chart in Phase A exit |

---

## Next sprint (W2)

1. `master-data-service` + `treaty-service` (header CRUD + `sp_validate_treaty`)
2. React treaty list wired to gateway
3. Retire `reinsurance-backend/` in-memory store

---

## Decision record

### DEC-007: Microservices + Java + Stored Procedures

- **Date:** 2026-06-13
- **Decider:** Product Owner
- **Choice:** Spring Boot microservices + PostgreSQL SPs; Python AI-only
- **Rationale:** SAP FS-RI / INSIS parity; financial logic in DB; enterprise maintainability
- **Impact:** Docs 02, 03, 07, 10, 11 updated; Week 1 scaffold changes from FastAPI to Java
