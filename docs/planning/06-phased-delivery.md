# 06 — Phased Delivery

## Overview

| Phase | Name | Duration | Go-live value |
|-------|------|----------|---------------|
| **A** | Foundation + Workflow | Months 1–4 | Treaty lifecycle on Camunda |
| **B** | Ceding Engine | Months 4–7 | SAP-class policy & claim ceding |
| **C** | Technical Accounting | Months 7–10 | Month-end, commissions, finance bridge |
| **D** | Claims Operations | Months 10–12 | Loss advice, cash call, linkage |
| **E** | Migration & Analytics | Months 12–15 | Receding, risk profile, lake |

**MVP go-live:** end of Phase B (treaty + ceding) for pilot tenant.  
**Operational go-live:** end of Phase C (finance) for enterprise tier.

---

## Phase A — Foundation (Months 1–4)

### Objectives
- SaaS tenant model live
- Camunda 8 deployed with core BPMN processes
- Treaty full lifecycle (EPIC-01)
- Policy RI conditions (EPIC-12)
- Approved security list (EPIC-08)

### Deliverables

| # | Deliverable | Camunda |
|---|-------------|---------|
| A1 | PostgreSQL schema + RLS + Alembic | — |
| A2 | Tenant onboarding API + UI | `tenant-provisioning.bpmn` |
| A3 | Reinsurer / broker master data | — |
| A4 | Treaty wizard (header → clauses) | — |
| A5 | Treaty consistency validation service | job: `validate-treaty` |
| A6 | Treaty activation maker-checker | `treaty-activation.bpmn` |
| A7 | Treaty renewal (selected + batch) | `treaty-renewal-batch.bpmn` |
| A8 | Policy RI conditions + validations | `uw-treaty-approval.bpmn` |
| A9 | Approved security list + upload | `security-list-approval.bpmn` |
| A10 | Document store integration | — |
| A11 | Audit log + correlation IDs | — |

### Exit criteria
- [ ] Two pilot tenants isolated (RLS penetration test pass)
- [ ] Treaty created → consistency → Camunda activation → checker approves → `activated_final`
- [ ] Policy linked with treaty code visible; UW approval workflow fires on treaty change
- [ ] All Phase A stories from EPIC-01, EPIC-12 traceability matrix pass

---

## Phase B — Ceding Engine (Months 4–7)

### Objectives
- Rules engine for all BRD ceding types
- Integration adapter for policy admin (per tenant)
- Claim ceding + CAT events

### Deliverables

| # | Deliverable | BRD |
|---|-------------|-----|
| B1 | Cession rules engine (QS, Surplus) | §8.1.1 |
| B2 | NPR: Net Retained XL, Gross XL, Common Account | §8.1.2 |
| B3 | Facultative combination matrix | §8.1.1 |
| B4 | Capacity validation (PML/EML/object/cover) | §3.1 |
| B5 | Policy registration webhook → auto-cession | §8.1 |
| B6 | Claim payment hook → PR + NPR recovery | §8.2 |
| B7 | CAT event aggregation + reinstatement recalc | §8.2.2–8.2.3 |
| B8 | Allocation report (granular) | §8.3 |
| B9 | Cession simulation API + UI | EPIC-04 US-04-010 |
| B10 | BRD §8.5 CAT regression suite (automated) | §8.5 |

### Exit criteria
- [ ] Policy bind produces correct cession rows for all treaty types
- [ ] Claim payment matches BRD CAT worked example
- [ ] False endorsement records omitted per §8.1.1
- [ ] Pilot tenant UAT sign-off from reinsurance SME

---

## Phase C — Technical Accounting (Months 7–10)

### Objectives
- Financial transactions table (BRD §11.1)
- Month/quarter close
- Commission, burning cost, leadership fees
- Finance export with Camunda approval

### Deliverables

| # | Deliverable | Camunda |
|---|-------------|---------|
| C1 | Financial transactions table + UI | `financial-transaction-approval.bpmn` |
| C2 | EoM provisional bookings batch | `eom-close.bpmn` |
| C3 | EoQ actual bookings + cancel provisional | `eoq-close.bpmn` |
| C4 | Commission: provisional, sliding, profit | `sliding-scale-batch.bpmn` |
| C5 | Leadership fees calculation | — |
| C6 | Burning cost simulate → approve → run | `burning-cost-approval.bpmn` |
| C7 | Premium reserve handling | — |
| C8 | Finance adapter (OF / generic GL export) | job: `post-to-finance` |
| C9 | Bordereaux generation | — |
| C10 | MDP installments on treaty activation | — |

### Exit criteria
- [ ] Month close: provisional FT created → finance approves in Tasklist → export to tenant finance
- [ ] Burning cost: simulation report → approver → delta FT posted
- [ ] Commission sliding scale batch matches BRD §14.2 example

---

## Phase D — Claims Operations (Months 10–12)

| # | Deliverable | Epic |
|---|-------------|------|
| D1 | Loss advice auto-flag + email | EPIC-13 |
| D2 | Cash call workflow | EPIC-15 |
| D3 | Policy linkage aggregate exposure | EPIC-14 |
| D4 | Claim compare report | EPIC-05 |
| D5 | FAC premium/commission display | EPIC-11 |

---

## Phase E — Migration & Analytics (Months 12–15)

| # | Deliverable | Epic |
|---|-------------|------|
| E1 | Treaty annex receding batch | EPIC-02 |
| E2 | Receding simulation | EPIC-02 |
| E3 | Risk profile (summary + transaction) | EPIC-06 |
| E4 | Azure lake Silver/Gold pipelines | EPIC-17 |
| E5 | Power BI dataset templates per tenant | EPIC-17 |
| E6 | Inward RI extra (if scoped) | EPIC-16 |

---

## Team & effort (indicative)

| Phase | Team size | Calendar |
|-------|-----------|----------|
| A | 4 FTE (2 BE, 1 FE, 1 DevOps/WF) | 4 months |
| B | 5 FTE (+1 domain engineer) | 3 months |
| C | 5 FTE | 3 months |
| D–E | 4–6 FTE | 5 months |

---

## Risk register

| Risk | Mitigation |
|------|------------|
| Camunda learning curve | BPMN templates + Camunda SaaS managed service |
| Multi-tenant data leak | RLS + automated tenant isolation tests in CI |
| Ceding accuracy | BRD regression suite from day 1 of Phase B |
| Finance integration variance | Adapter pattern per tenant; mock adapter for dev |
| Scope creep (SAP full) | Tier gating; BRD epics as change control baseline |
