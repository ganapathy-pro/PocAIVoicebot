# 05 — Module Map (SAP FS-RI Parity)

Mapping **SAP Reinsurance Management** capabilities → **APEX FS-AI modules** → **BRD epics**.

---

## Core SAP FS-RI process areas

| SAP area | SAP functions | APEX FS-AI module | BRD epic | SaaS tier |
|----------|---------------|-------------------|----------|-----------|
| **Master data** | Business partner, reinsurer, broker | Master Data | EPIC-08 | All |
| **Treaty admin** | Programme, version, layer, clause | Treaty Management | EPIC-01 | All |
| **Placement** | Facultative slip, market | Facultative | EPIC-11 | Pro+ |
| **Underwriting link** | Policy-treaty assignment | Policy RI Conditions | EPIC-12 | All |
| **Premium ceding** | Auto/manual cession | Cession Engine | EPIC-04 §8.1 | All |
| **Claim ceding** | Recovery, reinstatement | Claim Recovery | EPIC-04 §8.2–8.3 | Pro+ |
| **Technical account** | Ceded premium account | Premium Accounting | EPIC-07 | Pro+ |
| **Commission** | Sliding scale, profit | Commission Engine | EPIC-10 | Enterprise |
| **Adjustment** | Burning cost, MDP | Burning Cost | EPIC-09 | Enterprise |
| **Settlement** | Bordereaux, SoA | Bordereaux & Documents | EPIC-07, EPIC-11 | Pro+ |
| **Cash call** | Request, settlement | Cash Call | EPIC-15 | Enterprise |
| **Notifications** | Loss advice | Loss Advice | EPIC-13 | Pro+ |
| **Migration** | Receding, annex | Treaty Receding | EPIC-02 | Enterprise |
| **Analytics** | Risk profile, compare | Analytics Hub | EPIC-05,06,17 | Enterprise |
| **Workflow** | Approval, status | **Camunda Workflows** | §5.4, §16.3, §11 | All |

---

## BRD epic → delivery phase

| Epic | Name | Phase | Camunda process |
|------|------|-------|-----------------|
| EPIC-01 | Treaty Configuration | A | `treaty-activation`, `treaty-renewal-batch` |
| EPIC-12 | Policy RI Treaty Conditions | A | `uw-treaty-approval` |
| EPIC-08 | Approved Security List | A | `security-list-approval` |
| EPIC-04 | Ceding Process | B | `cession-review` (optional) |
| EPIC-14 | Policy Linkage | B | — (rules in engine) |
| EPIC-07 | Month & Quarter Closing | C | `financial-transaction-approval`, `eom-close` |
| EPIC-10 | Commission Setup | C | `sliding-scale-batch` |
| EPIC-03 | Leadership Fees | C | — (batch + FT) |
| EPIC-09 | Burning Cost | C | `burning-cost-approval` |
| EPIC-13 | Loss Advice | D | `loss-advice-notification` |
| EPIC-15 | Cash Call | D | `cash-call` |
| EPIC-05 | Claim Compare | E | — (report) |
| EPIC-06 | Risk Profile | E | — (batch + report) |
| EPIC-17 | Data & Analytics | E | — (ETL) |
| EPIC-02 | Receding Existing Policies | E | `treaty-annex-receding` |
| EPIC-11 | FAC Premium Display | B/C | — |
| EPIC-16 | Inward RI Extra | Future | TBD |

---

## SAP transaction types → APEX financial transactions

| SAP-style transaction | APEX `transaction_type` | BRD ref |
|----------------------|-------------------------|---------|
| Ceded premium | `CEDED_PREMIUM` | §8.1 |
| Commission | `COMMISSION` | §14 |
| MDP installment | `MDP_INSTALLMENT` | §5.6 |
| Reinstatement premium | `REINSTATEMENT` | §5.7, §8.2.3 |
| Leadership fee | `LEADERSHIP_FEE` | §7 |
| Burning cost delta | `BURNING_COST` | §13 |
| Provisional EoM | `PROVISIONAL_EOM` | §11.2 |
| Actual EoQ | `ACTUAL_EOQ` | §11.3 |
| Cash call | `CASH_CALL` | §19 |
| Reversal | `REVERSAL` | §6 |

---

## Screen map (APEX FS-AI UI modules)

### Treaty Management
- Treaty register (filter by LOB, status, UW year)
- Treaty wizard: Header → Reinsurers → Layers → Cover groups → Clauses → Premiums → Documents
- Treaty summary (BRD §5.12)
- Activation inbox (Camunda Tasklist)
- Renewal manager

### Cession Engine
- Policy cession simulator
- Cession register
- Allocation report

### Claim Recovery
- Claim register
- Recovery calculator
- CAT event monitor
- Cash call manager

### Technical Accounting
- Financial transactions table (BRD §11.1)
- Month/quarter close console
- Commission runs
- Burning cost dashboard

### Master Data
- Reinsurers & brokers
- Approved security list

### Analytics
- Executive dashboard
- Risk profile generator
- Claim compare
- Export to tenant lake

### Administration (SaaS)
- Tenant settings
- Integration connectors
- User & role management
- Camunda process monitor (Operate link)

---

## Wave 1 PM artefacts → implementation mapping

| PM output | Implementation target |
|-----------|----------------------|
| `epics/EPIC-01-treaty-configuration/` | Treaty Management module + `treaty-activation.bpmn` |
| `epics/EPIC-04-ceding-process/` | Cession Engine service |
| `epics/EPIC-12-policy-ri-treaty-conditions/` | Policy RI + `uw-treaty-approval.bpmn` |
| `traceability-matrix.md` | Jira/Azure DevOps import |
| `wave-1-summary.md` | Phase A acceptance tests |
