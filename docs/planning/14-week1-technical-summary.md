# 14 — Week 1 Technical Summary

**Date:** 2026-06-13  
**Architecture:** Component-based microservices (SAP extensibility path)  
**Status:** Foundation scaffold delivered

---

## Design decision

Start with **composable business components** (`apex.tenant`, `apex.treaty`, …) registered in a **component registry**, with **configuration tables** and **hook SPI** ready for SAP-style customizing — not a throwaway prototype.

| Principle | Implementation |
|-----------|----------------|
| Component composition | `platform-kernel` + `component.yaml` per service |
| SAP customizing path | `platform.configuration_entries` (GLOBAL→TENANT→COMPANY→BRANCH) |
| SAP BAdI path | `HookRegistry` + `platform.hook_registrations` |
| Financial correctness | `treaty.sp_validate_treaty` + future cession SPs |
| Multi-tenant SaaS | PostgreSQL RLS on all domain tables |
| Python scope | AI only — not used in W1 scaffold |

---

## Architecture diagram

```mermaid
flowchart TB
    subgraph client [Client Tier]
        UI[React + MUI]
        GW[API Gateway :8080]
    end

    subgraph platform [Platform Layer]
        KERNEL[platform-kernel\nComponent + Config + Hooks]
        COMMON[platform-common\nTenant + RLS + Security]
    end

    subgraph services [Business Components W1]
        TEN[tenant-service\napex.tenant :8081]
    end

    subgraph data [Data Layer]
        PG[(PostgreSQL 16\n8 schemas + RLS + SPs)]
        RD[(Redis)]
        ZB[Zeebe + Operate + Tasklist]
    end

    UI --> GW --> TEN
    TEN --> KERNEL
    TEN --> COMMON
    TEN --> PG
    GW -.-> ZB
```

---

## ER diagram (core entities)

```mermaid
erDiagram
    tenants ||--o{ companies : has
    tenants ||--o{ tenant_components : enables
    components ||--o{ tenant_components : registered
    tenants ||--o{ configuration_entries : configures
    companies ||--o{ branches : has
    tenants ||--o{ reinsurers : owns
    tenants ||--o{ treaties : owns
    treaties ||--o{ participants : has
    treaties ||--o{ commission_rules : has
    policies ||--o{ cessions : generates
    claims ||--o{ recoveries : allocates
```

---

## Deliverables checklist

| # | Deliverable | Status | Location |
|---|-------------|--------|----------|
| D1 | Docker environment | Done | `docker-compose.yml` |
| D2 | Core API foundation | Done | `services/tenant-service`, `services/api-gateway` |
| D3 | Multi-tenant RLS | Done | `V006__row_level_security.sql` |
| D4 | SAP FS-RI domain schema | Done | `V003`–`V005` migrations |
| D5 | Component registry + config | Done | `V002`, `platform-kernel` |
| D6 | Seed data (ADNIC demo) | Done | `V008__seed_demo.sql` |
| D7 | Integration tests | Done | `TenantServiceIntegrationTest` |
| D8 | Developer guide | Done | `README-PLATFORM.md` |

**Pending W2:** Camunda BPMN + Java Zeebe worker, `treaty-service` component

---

## API catalog (Week 1)

| Method | Path | Service | Description |
|--------|------|---------|-------------|
| GET | `/health` | tenant-service | Health check |
| GET | `/version` | tenant-service | Platform version |
| GET | `/tenant/current` | tenant-service | Current tenant + default company |

**Required header:** `X-Tenant-Id: 11111111-1111-1111-1111-111111111111`

---

## Tenant security design

1. Request enters with `X-Tenant-Id` (dev) or JWT claim (prod)
2. `TenantContextFilter` sets `TenantContext`
3. `TenantSessionExecutor` runs `SET app.tenant_id` on JDBC connection
4. PostgreSQL RLS policies enforce `tenant_id = platform.current_tenant_id()`
5. Audit columns (`created_at`, `created_by`, `updated_at`, `updated_by`) on all tables

---

## Component registry (seeded)

| Component ID | Type | Schema |
|--------------|------|--------|
| apex.tenant | BUSINESS | platform |
| apex.master-data | BUSINESS | master |
| apex.treaty | BUSINESS | treaty |
| apex.cession | BUSINESS | cession |
| apex.claims | BUSINESS | claims |
| apex.accounting | BUSINESS | accounting |
| apex.workflow | TECHNICAL | workflow |

---

## Risks

| Risk | Mitigation |
|------|------------|
| Camunda stack heavy locally | Elasticsearch required for Operate/Tasklist; use profile `infra-min` later |
| Flyway in tenant-service owns all schemas | Split per-service Flyway in W2 |
| Hook SPI unused until Phase B | Registry tables + no-op executor in place |
| Configuration UI not built | Admin API in W6 |

---

## Next sprint (Week 2)

1. `master-data-service` component (`apex.master-data`)
2. `treaty-service` component — CRUD + `sp_validate_treaty` integration
3. `treaty-approval.bpmn` + `workflow-service`
4. React admin shell with MUI — tenant context header
5. Retire `reinsurance-backend/` in-memory prototype
