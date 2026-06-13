# 08 — Camunda Workflows

All processes are **tenant-scoped**: every instance carries `tenant_id` as a process variable. Workers reject jobs missing `tenant_id`.

---

## Process catalogue

| Process ID | BRD trigger | Human tasks | Automated jobs |
|------------|-------------|-------------|----------------|
| `tenant-provisioning` | New SaaS tenant signup | Platform admin review (optional) | `provision-db`, `deploy-tenant-config`, `send-welcome` |
| `treaty-activation` | Maker clicks "Review Treaty" | Checker approve/reject | `validate-treaty`, `post-activation-ft`, `notify-maker` |
| `treaty-renewal-batch` | Monthly timer (1st of month) | RI review (optional per config) | `select-expiring-treaties`, `copy-treaty`, `notify-renewals` |
| `uw-treaty-approval` | Annex with treaty change | UW approver | `validate-ri-conditions`, `notify-operations` |
| `security-list-approval` | Security list upload | Compliance approver | `validate-exposure`, `apply-security-list` |
| `financial-transaction-approval` | EoM/EoQ batch creates FTs | Finance approver | `validate-ft-rules`, `post-to-finance`, `generate-soa` |
| `eom-close` | Month-end timer | — | `run-provisional-bookings`, `start-ft-approval` |
| `eoq-close` | Quarter-end timer | — | `cancel-provisional`, `run-actual-bookings`, `start-ft-approval` |
| `burning-cost-approval` | Burning cost batch due | RI approver after simulation | `run-bc-simulation`, `run-bc-actual`, `post-bc-ft` |
| `sliding-scale-batch` | Post-treaty-expiry timer | — | `calc-loss-ratio`, `calc-commission`, `post-commission-ft` |
| `loss-advice-notification` | Claim exceeds LOSSADVICE | — | `calc-distribution`, `send-loss-advice-email` |
| `cash-call` | Cash call triggered on claim | RI + Finance | `calc-cash-call`, `notify-reinsurers`, `update-allocation-report` |
| `treaty-annex-receding` | Treaty annex initiated | RI approver for execute | `simulate-receding`, `execute-receding`, `validate-receding` |

---

## Process: `treaty-activation` (detail)

**BRD:** §5.4.2 Maker-checker principle

```mermaid
flowchart TD
    Start([Maker: Review Treaty]) --> V[Job: validate-treaty]
    V -->|errors| E[Notify maker - fix errors]
    E --> End1([End - Not Valid])
    V -->|ok| HT{User task: Checker approval}
    HT -->|reject| C[Post treaty comment]
    C --> N1[Email maker]
    N1 --> End2([End - On Hold])
    HT -->|approve| F{Gateway: Final or Not Final?}
    F -->|Not Final| A1[Set activated_not_final]
    F -->|Final| A2[Set activated_final]
    A1 --> P[Job: post-activation-ft]
    A2 --> P
    P --> End3([End - Activated])
```

### Process variables

| Variable | Type | Description |
|----------|------|-------------|
| `tenant_id` | string | Tenant UUID |
| `treaty_id` | string | Treaty UUID |
| `maker_user_id` | string | Submitter |
| `checker_user_id` | string | Assigned checker |
| `activation_type` | enum | `not_final` \| `final` |
| `treaty_reference` | string | For emails |

### Zeebe message correlation

- Message `treaty-checker-decision` correlated by `treaty_id`

---

## Process: `uw-treaty-approval`

**BRD:** §16.3 UW approval for treaty selection on annex

```mermaid
flowchart TD
    Start([Annex submitted with treaty change]) --> R[Job: validate-ri-conditions]
    R -->|invalid| Block[Block annex - show errors]
    R -->|valid + approval required| HT[User task: UW approver]
    R -->|valid + no approval| Proceed[Allow annex completion]
    HT -->|reject| Reject[Notify operations]
    HT -->|approve| Proceed
    Proceed --> End([End])
```

---

## Process: `burning-cost-approval`

**BRD:** §13.2 Simulation before actual batch

```mermaid
flowchart TD
    Start([Timer / manual trigger]) --> Sim[Job: run-bc-simulation]
    Sim --> Report[Generate simulation report]
    Report --> HT[User task: RI approver reviews]
    HT -->|reject| End1([End - no run])
    HT -->|approve| Actual[Job: run-bc-actual]
    Actual --> FT[Job: post-bc-ft delta]
    FT --> End2([End])
```

---

## Process: `financial-transaction-approval`

**BRD:** §11.1 FT approval before OF ingestion

```mermaid
flowchart TD
    Start([FT batch created]) --> V[Job: validate-ft-rules]
    V --> HT[User task: Finance approver]
    HT -->|reject| Amend[Return to RI for amendment]
    HT -->|approve| Post[Job: post-to-finance]
    Post --> Doc[Job: generate-soa]
    Doc --> End([End])
```

---

## Worker job types

| Job type | Worker service | Calls |
|----------|----------------|-------|
| `validate-treaty` | treaty-worker | `TreatyService.consistency_check()` |
| `post-activation-ft` | accounting-worker | `AccountingService.create_activation_ft()` |
| `run-cession` | cession-worker | `CessionEngine.apply()` |
| `run-bc-simulation` | accounting-worker | `BurningCostService.simulate()` |
| `post-to-finance` | integration-worker | `FinanceAdapter.export()` |
| `send-email` | notification-worker | SMTP / Graph API |
| `validate-ri-conditions` | treaty-worker | `PolicyRiService.validate()` |

### Worker implementation pattern (Python)

```python
# workers/treaty_worker/handlers.py
from pyzeebe import ZeebeWorker, Job

worker = ZeebeWorker()

@worker.task(task_type="validate-treaty")
async def validate_treaty(job: Job):
    tenant_id = job.variables["tenant_id"]
    treaty_id = job.variables["treaty_id"]
    errors = await treaty_service.consistency_check(tenant_id, treaty_id)
    if errors:
        return {"valid": False, "errors": errors}
    return {"valid": True}
```

---

## Tasklist integration (UI)

| Approach | When |
|----------|------|
| **Embedded Tasklist** (iframe) | Fast MVP for checker/finance inbox |
| **Custom inbox** in APEX FS-AI | Production — unified UX, tenant branding |

Custom inbox API:
- `GET /api/workflows/tasks` — proxy Camunda Tasklist with tenant filter
- `POST /api/workflows/tasks/{id}/complete` — complete with variables

---

## BPMN deployment strategy

| Environment | Strategy |
|-------------|----------|
| dev | Auto-deploy on CI from `camunda/processes/` |
| staging | Versioned deployment; migration scripts for in-flight instances |
| prod | Blue/green BPMN versions; `processDefinitionKey` versioned |

### Tenant-specific customization (Enterprise tier)

- Optional BPMN overlay per tenant stored in `tenant_bpmn_overrides`
- Deployed as separate process definition key suffix: `treaty-activation-acme-v2`

---

## Monitoring & operations

| Tool | Use |
|------|-----|
| **Operate** | Stuck treaty activations, incident replay |
| **Grafana** | Process completion time SLAs |
| **Audit log** | Correlate `processInstanceKey` to business entities |

### SLA targets (proposed)

| Process | Target completion |
|---------|-------------------|
| Treaty activation (checker) | 48h human task |
| UW treaty approval | 24h |
| Finance FT approval | 72h (month-end window) |
| Loss advice notification | < 1h automated |

---

## Security

- Zeebe gateway authenticated (mTLS or OAuth)
- Workers use service account; set `app.tenant_id` before DB access
- Human tasks assigned by candidate groups: `tenant_{id}_ri_checker`, `tenant_{id}_finance`
- Process variables must NOT contain PII in Camunda if tenant requires data residency — store IDs only, resolve in workers
