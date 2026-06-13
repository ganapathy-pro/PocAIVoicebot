# 09 — Current State vs Target Gap

## Prototype today

**Location:** `APEX-FS-AI/CoverIS/`  
**Type:** Single-tenant mock with seed data  
**Completion vs SAP-class SaaS:** ~5%

---

## Layer-by-layer gap

| Layer | Current | Target (SaaS + Camunda) | Gap |
|-------|---------|-------------------------|-----|
| **Tenancy** | None | `tenant_id` + RLS on all tables | 🔴 Critical |
| **Database** | In-memory Python dict | PostgreSQL 16 | 🔴 Critical |
| **Workflow** | None (direct PATCH) | Camunda 8 BPMN | 🔴 Critical |
| **Auth** | None | OIDC + RBAC per tenant | 🔴 Critical |
| **Treaty CRUD** | Read seed + basic POST | Full wizard + lifecycle | 🟠 Major |
| **Treaty activation** | Status PATCH | `treaty-activation.bpmn` | 🔴 Critical |
| **Policy admin** | List + read RI tab | Full EPIC-12 + integration | 🟠 Major |
| **Ceding engine** | Basic simulate | Full PR/NPR/FAC/CAT rules | 🟠 Major |
| **Claim recovery** | Mock calculate | §8.2 full + reinstatements | 🟠 Major |
| **Accounting** | Mock premium accounts | FT table + EoM/EoQ | 🔴 Critical |
| **Finance bridge** | None | Per-tenant adapter | 🔴 Critical |
| **Documents** | None | Blob store + treaty train stop | 🟡 Moderate |
| **Bordereaux** | Generate mock | Production PDF/Excel | 🟡 Moderate |
| **Reporting** | Dashboard KPIs | Risk profile, claim compare, lake | 🟡 Moderate |
| **Audit** | None | Immutable audit log | 🔴 Critical |
| **CI/CD** | None | K8s + Helm pipelines | 🟠 Major |

Legend: 🔴 Critical | 🟠 Major | 🟡 Moderate | 🟢 Done

---

## What works today (keep & migrate)

| Feature | File / endpoint | Migration notes |
|---------|-----------------|-----------------|
| Dashboard KPIs | `GET /api/dashboard/stats` | Rewire to SQL aggregates |
| Treaty list/detail | `GET /api/treaties` | Add `tenant_id` filter |
| XOL programs | `GET /api/xol-programs` | Merge into TreatyLayer model |
| Facultative | `GET/POST /api/facultative` | Keep API shape |
| Cession simulate | `POST /api/cessions/simulate` | Extract to `CessionEngine` service |
| Claims recovery | `POST /api/claims/{id}/calculate-recovery` | Extend for NPR |
| Policy list | `GET /api/policies` | Replace with integration cache |
| React module shell | `src/core/CoreShell.tsx` | Keep; add Tasklist inbox |
| RI navigation | `src/reinsurance/*` | Evolve screen by screen |
| Seed data | `seed_data.py` | Convert to per-tenant seed migration |

---

## PM artefacts vs code

| Artefact | Status | Code status |
|----------|--------|-------------|
| EPIC-01 (18 stories, 52 tests) | ✅ Documented | ❌ Not implemented |
| EPIC-04 Wave 1 (10 stories) | ✅ Documented | 🟡 ~20% (basic simulate) |
| EPIC-12 (7 stories) | ✅ Documented | 🟡 ~15% (read-only RI tab) |
| EPIC-07–17 | 📋 Backlog only | ❌ Not started |
| Camunda workflows | ✅ Planned (doc 08) | ❌ Not started |
| SaaS tenancy | ✅ Planned (doc 02) | ❌ Not started |

**PM docs path:** `~/Dropbox/.../adnic/Reinsurance/pm-agent/outputs/`

---

## Migration path from prototype

```mermaid
flowchart LR
    P1[Prototype\nin-memory] --> P2[S1: PostgreSQL\n+ tenant RLS]
    P2 --> P3[S6-S7: Camunda\ntreaty activation]
    P3 --> P4[S13+: Cession\nengine]
    P4 --> P5[S21+: Accounting\n+ finance]
```

### Do NOT throw away

- React component library (`ui.tsx`, `StatusBadge`, layouts)
- OpenAPI endpoint shapes (evolve, don't break blindly)
- Seed data as **tenant demo seed** script
- Cession simulation logic in `main.py` (refactor to service)

### Deprecate

- `store: dict` in-memory pattern
- Direct `PATCH /treaties/{id}/status` without workflow
- `reinsurance-backend/` folder name → `core-api/`

---

## Test coverage gap

| Suite | PM agent tests | Automated today |
|-------|----------------|-----------------|
| EPIC-01 | 52 test cases defined | 0 |
| EPIC-04 | 22 test cases defined | 0 |
| EPIC-12 | 16 test cases defined | 0 |
| Tenant isolation | Not defined yet | 0 |
| Camunda process tests | Not defined yet | 0 |

**Action:** Import PM test cases into pytest + Playwright in S6.

---

## Estimated effort to close gap

| Milestone | Sprints | % of SAP-class |
|-----------|---------|----------------|
| Phase A complete | S1–S12 | 35% |
| Phase B complete | S13–S20 | 60% |
| Phase C complete | S21–S28 | 80% |
| Phase D–E complete | S29–S36 | 95%+ |
