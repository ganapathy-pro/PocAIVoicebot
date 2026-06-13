# 07 — Sprint Roadmap (2-week sprints)

Assumes Phase A start; team: 2 backend, 1 frontend, 1 DevOps/Camunda, 0.5 QA.

---

## Phase A sprints

| Sprint | Goals | Key outputs |
|--------|-------|-------------|
| **S1** | SaaS foundation | `platform` schema, RLS, JWT filter, docker-compose (PG + Zeebe), **tenant-service** + **api-gateway** (Java), Flyway |
| **S2** | Master data | Reinsurer/broker CRUD API + UI; tenant seed |
| **S3** | Treaty header | Auto-ref, aux status, currency, XOL type (EPIC-01 US-01-001..003) |
| **S4** | Treaty panel & layers | Participants, XOL layers, GNEPI/MDP calc (US-01-004..007) |
| **S5** | Cover groups & clauses | Cover mapping, AAD/AAL, copy layer (US-01-006..007) |
| **S6** | Consistency service | `validate-treaty` worker job; status → on_hold |
| **S7** | Camunda treaty activation | `treaty-activation.bpmn` + Tasklist inbox UI (US-01-008..010) |
| **S8** | Treaty premiums & docs | MDP installments, document store (US-01-014..017) |
| **S9** | Renewal workflows | Selected + batch renewal BPMN (US-01-011..013) |
| **S10** | Policy RI conditions | Full EPIC-12 + `uw-treaty-approval.bpmn` |
| **S11** | Security list | EPIC-08 upload + approval workflow |
| **S12** | Phase A hardening | UAT, RLS audit, treaty summary report (US-01-018) |

**Phase A release:** `v10.1.0-treaty`

---

## Phase B sprints

| Sprint | Goals | Key outputs |
|--------|-------|-------------|
| **S13** | Policy integration adapter | Webhook + policy cache sync |
| **S14** | Proportional ceding | QS + Surplus engine (US-04-001..003) |
| **S15** | NPR ceding | Net/Gross/Common XL (US-04-004..006) |
| **S16** | Capacity validation | PML/EML rules (US-04-007) |
| **S17** | Cession UI + allocation report | Simulator + report (US-04-008..010) |
| **S18** | Claim ceding PR | §8.2.1 |
| **S19** | Claim ceding NPR + CAT | §8.2.2–8.2.3, §8.5 regression |
| **S20** | Phase B UAT | Pilot tenant go-live |

**Phase B release:** `v10.2.0-ceding`

---

## Phase C sprints

| Sprint | Goals |
|--------|-------|
| **S21** | Financial transactions table + approval BPMN |
| **S22** | EoM provisional batch |
| **S23** | EoQ actual + reversal logic |
| **S24** | Commission engine (provisional + sliding) |
| **S25** | Burning cost simulate/approve/run |
| **S26** | Leadership fees + MDP activation postings |
| **S27** | Finance export adapter + bordereaux |
| **S28** | Phase C UAT |

**Phase C release:** `v10.3.0-accounting`

---

## Phase D–E sprints (summary)

| Sprint | Goals |
|--------|-------|
| S29–S30 | Loss advice, cash call (Camunda) |
| S31–S32 | Policy linkage, claim compare |
| S33–S34 | Treaty receding annex batch |
| S35–S36 | Risk profile, lake ETL, Power BI |

---

## Definition of Done (every sprint)

- [ ] Unit tests for domain logic
- [ ] API contract in OpenAPI updated
- [ ] Tenant isolation test passes
- [ ] Camunda process version deployed to staging
- [ ] Traceability matrix stories marked `Delivered`
- [ ] No regression in prior phase test suites

---

## Repository structure (target by S1)

```
APEX-FS-AI/CoverIS/
├── docs/planning/
├── frontend/                ← React + MUI
├── services/
│   ├── api-gateway/         ← Spring Cloud Gateway
│   ├── tenant-service/
│   ├── master-data-service/
│   ├── treaty-service/
│   ├── cession-service/
│   ├── claims-service/
│   ├── accounting-service/
│   ├── workflow-service/    ← Java Zeebe workers
│   └── ai-service/          ← Python ONLY
├── platform-common/         ← Shared Java lib
├── database/                ← Cross-cutting Flyway / ER diagrams
├── camunda/processes/
├── docker-compose.yml
└── reinsurance-backend/     ← deprecated
```
