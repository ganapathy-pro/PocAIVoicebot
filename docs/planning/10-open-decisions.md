# 10 — Open Decisions

Record decisions here as they are made. Blockers marked 🔴.

---

## Strategic

| # | Decision | Options | Status | Notes |
|---|----------|---------|--------|-------|
| D1 | **INSIS relationship** | A) Side-by-side API sync B) Replace INSIS RI module C) Greenfield only | 🔴 Open | BRD assumes INSIS V10 in scope |
| D2 | **Inward RI** | A) Outward only (BRD) B) Include EPIC-16 in v1 | 🔴 Open | Affects scope + timeline |
| D3 | **First pilot tenant** | ADNIC internal vs external carrier | 🔴 Open | Drives UAT data |
| D4 | **SaaS deployment region** | UAE only / GCC / global | 🔴 Open | Data residency for Camunda + PG |
| D5 | **Finance target** | Oracle Financials / SAP FI / generic GL CSV | 🔴 Open | Adapter design |

---

## Technical

| # | Decision | Options | Status | Recommendation |
|---|----------|---------|--------|----------------|
| T1 | **Camunda hosting** | A) Camunda 8 SaaS B) Self-hosted Zeebe on K8s | 🔴 Open | SaaS for speed; self-host for data residency |
| T2 | **Multi-tenancy model** | A) Row-level RLS B) Schema per tenant C) DB per tenant | 🟡 Proposed: **A** for MVP | Enterprise option C later |
| T3 | **Monolith vs microservices** | A) Modular monolith B) Microservices | 🟢 **B — Microservices** | See doc 12 |
| T4 | **Tasklist UI** | A) Embed Camunda Tasklist B) Custom inbox | 🟡 Proposed: **A** S7, **B** S12 | |
| T5 | **Policy admin integration** | A) REST pull B) Webhook push C) Both | 🟡 Proposed: **A** side-by-side | INSIS API |
| T6 | **Identity provider** | Azure AD B2C / Keycloak / Auth0 | 🟡 Proposed: **JWT dev → Keycloak** | |
| T7 | **Worker language** | Python (pyzeebe) / Java Spring Zeebe | 🟢 **Java Spring Zeebe** | Python = AI only |
| T8 | **Domain backend** | Python FastAPI / Java Spring Boot | 🟢 **Java Spring Boot** | SP-based logic |
| T9 | **Business logic location** | Java services / PostgreSQL SPs | 🟢 **PostgreSQL SPs** | Calculations & posting |
| T10 | **Repository layout** | `reinsurance-backend` → `services/*` | 🟢 Approved | Execute W1 |

---

## Product / SaaS

| # | Decision | Options | Status |
|---|----------|---------|--------|
| P1 | **Pricing tier boundaries** | See doc 01 tier table | 🔴 Open |
| P2 | **Trial tenant self-signup** | Yes / invite-only | 🔴 Open |
| P3 | **Tenant BPMN customization** | Enterprise only / none | 🟡 Proposed: Enterprise only |
| P4 | **LOB go-live order** | Motor QS first / Property / All | 🟡 Proposed: Motor QS (seed data) |

---

## Resolved (from planning session)

| # | Decision | Resolution | Date |
|---|----------|------------|------|
| R1 | Product name | **APEX FS-AI** | 2026-06-13 |
| R2 | Delivery model | **Multi-tenant SaaS** | 2026-06-13 |
| R3 | Workflow engine | **Camunda 8** (Zeebe) | 2026-06-13 |
| R4 | Target parity | **SAP FS-RI functional** (outward) | 2026-06-13 |
| R5 | Requirements baseline | **ADNIC BRD v6.0 + 17 epics** | 2026-06-13 |
| R6 | Core database | **PostgreSQL + RLS** | 2026-06-13 |
| R7 | Architecture style | **Microservices** | 2026-06-13 |
| R8 | Domain backend | **Java Spring Boot 3.4** | 2026-06-13 |
| R9 | Business logic | **PostgreSQL stored procedures** | 2026-06-13 |
| R10 | Python scope | **AI service only** | 2026-06-13 |
| R11 | Product composition | **Component-based architecture** | 2026-06-13 |
| R12 | Extensibility model | **Configuration + hooks** (SAP customizing path) | 2026-06-13 |

---

## Decision log template

```markdown
### DEC-XXX: [Title]
- **Date:**
- **Decider:**
- **Choice:**
- **Rationale:**
- **Impact on plan:**
```

---

## Next planning actions

1. Resolve **D1** (INSIS integration mode) — blocks policy adapter design.
2. Resolve **T1** (Camunda SaaS vs self-host) — blocks S1 docker-compose.
3. Resolve **D5** (finance target) — blocks Phase C adapter.
4. Kick off **S1** after D1 + T1 resolved.
