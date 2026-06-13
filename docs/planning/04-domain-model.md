# 04 — Domain Model

All business entities include `tenant_id` unless noted as platform-global.

---

## Platform entities

```
Tenant
├── id, slug, name, tier (starter|professional|enterprise)
├── status (trial|active|suspended)
├── settings (JSON: currency, timezone, feature_flags)
└── integrations[] → TenantIntegration

User
├── id, tenant_id, email, roles[]
└── external_id (IdP subject)

AuditEvent
├── tenant_id, actor_id, entity_type, entity_id
├── action, payload, correlation_id (Zeebe process instance key)
└── created_at
```

---

## Master data

```
Reinsurer
├── tenant_id, code, name, country, rating
├── approved_security (link to security list)
└── active

Broker
├── tenant_id, code, name, contact
└── active

ApprovedSecurityEntry
├── tenant_id, reinsurer_id, allowed_exposure
├── valid_from, valid_to, approved_by
└── workflow_status (Camunda)
```

---

## Treaty domain

```
Treaty
├── tenant_id
├── reference (auto: TPRFIR10001_2024 pattern per BRD §5.3.1)
├── uw_year, contract_type (PR|NPR), lob
├── valid_from, valid_to, currency
├── xol_covering_type (net_retained|gross|common_account)
├── aux_status (not_valid|on_hold|activated_not_final|activated_final)
├── workflow_instance_key (Camunda)
└── version, created_by, updated_at

TreatyParticipant
├── treaty_id, reinsurer_id, share_pct, broker_id
├── leader (bool), overrides (JSON)
└── sign_off (bool)

TreatyLayer (NPR)
├── treaty_id, layer_no, attachment, limit
├── gnepi, prem_rate, mnd_pct, reinstatement_config
├── aad, aal, reinstatement_limit (calculated)
└── burning_cost_config

TreatyCoverGroup
├── treaty_id, name, lob, geo_area
└── covers[] (cover codes)

TreatyClause
├── treaty_id, layer_id?, clause_code, terms (JSON)
└── percentage_precision, value_precision

TreatyPremiumInstallment
├── treaty_id, layer_id, reinsurer_id
├── installment_no, due_date, pay_date, amount
└── adjustment_period (annual|semi|quarterly|monthly)

TreatyDocument
├── treaty_id, document_type, blob_path
├── signed, mapped_name
└── uploaded_by
```

---

## Policy & ceding domain

```
Policy (mirror / cache from Policy Admin integration)
├── tenant_id, external_policy_id, policy_number
├── line (life|non-life|medical), lob, uw_year
├── insured_name, sum_insured, currency, status
└── synced_at

RiPolicyCondition
├── tenant_id, policy_id, treaty_id
├── treaty_code, treaty_description, treaty_uw_year (denormalized)
└── workflow_status (UW approval via Camunda)

CessionRegister
├── tenant_id, policy_id, treaty_id
├── cession_type (qs|surplus|fac|net_xl|gross_xl|common_xl)
├── gross_premium, ceded_premium, ceded_pct
├── sum_insured, ceded_sum_insured
├── endorsement_id?, status (simulated|posted|reversed)
└── calculation_snapshot (JSON)
```

---

## Claims domain

```
Claim
├── tenant_id, external_claim_id, policy_id
├── claim_number, incident_date, status
├── indemnity, expenses, total_payable
└── cat_event_id?

ClaimCession
├── claim_id, treaty_id, layer_id?
├── recovery_amount, share_pct
└── reinstatement_triggered (bool)

CatEvent
├── tenant_id, name, valid_from, valid_to
├── aggregate_loss, layer_burn[]
└── reinstatement_state (JSON)

CashCall
├── tenant_id, claim_id, treaty_id
├── amount, status, workflow_instance_key
└── allocation_report_ref
```

---

## Accounting domain

```
FinancialTransaction
├── tenant_id, treaty_id, reinsurer_id?
├── transaction_type, amount, currency
├── period (month|quarter), quarter_no
├── status (pending|approved|posted_to_finance|cancelled)
├── workflow_instance_key
├── unique_business_id (OF ingestion key)
└── documents[]

CommissionRun
├── tenant_id, treaty_id, run_type (provisional|sliding|profit)
├── loss_ratio, commission_pct, amount, delta
└── batch_job_id

BurningCostRun
├── tenant_id, treaty_id, simulation (bool)
├── results (JSON per reinsurer)
└── workflow_instance_key

Bordereau
├── tenant_id, treaty_id, type (premium|claim)
├── period_from, period_to, generated_at
└── blob_path
```

---

## Entity relationship (core path)

```mermaid
erDiagram
    Tenant ||--o{ Treaty : owns
    Tenant ||--o{ Policy : owns
    Treaty ||--o{ TreatyParticipant : has
    Treaty ||--o{ TreatyLayer : has
    Treaty ||--o{ TreatyCoverGroup : has
    Policy ||--o| RiPolicyCondition : links
    RiPolicyCondition }o--|| Treaty : references
    Policy ||--o{ CessionRegister : generates
    Policy ||--o{ Claim : has
    Claim ||--o{ ClaimCession : allocates
    Treaty ||--o{ FinancialTransaction : posts
    Treaty ||--o{ Bordereau : produces
```

---

## Camunda correlation keys

| Entity | Zeebe correlation key |
|--------|----------------------|
| Treaty | `treaty-{tenant_id}-{treaty_id}` |
| Policy annex | `policy-{tenant_id}-{policy_id}-annex-{annex_id}` |
| Financial transaction batch | `ft-{tenant_id}-{period}-{treaty_id}` |
| Burning cost run | `bc-{tenant_id}-{treaty_id}-{run_id}` |
| Cash call | `cc-{tenant_id}-{claim_id}` |

All include `tenant_id` as process variable for worker routing.
