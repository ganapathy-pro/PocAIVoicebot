# 03 — Technology Stack (Fixed Choices)

> **Architecture pivot (2026-06-13):** Microservices + **Java Spring Boot** + **PostgreSQL stored procedures**.  
> **Python is AI-only.** See [12-microservices-java-sp-architecture.md](./12-microservices-java-sp-architecture.md).

---

## Stack summary

| Layer | Technology | Version / notes |
|-------|------------|-----------------|
| **Product** | APEX FS-AI | V10 SaaS |
| **Frontend** | React + TypeScript + Vite + **Material UI** | Existing codebase + MUI |
| **API Gateway** | **Spring Cloud Gateway** | Tenant routing, rate limit |
| **Domain microservices** | **Java 21 + Spring Boot 3.4** | One service per bounded context |
| **Shared library** | `platform-common` | Tenant context, audit, errors |
| **AI service** | **Python 3.13 + FastAPI** | Voice, RAG, assistant — **only** |
| **Workflow** | **Camunda 8** (Zeebe) | Operate + Tasklist + BPMN |
| **Workflow workers** | **Java Spring Zeebe** | `@JobWorker` in `workflow-service` |
| **Database** | **PostgreSQL 16+** | RLS multi-tenancy |
| **Business logic** | **PL/pgSQL stored procedures** | Cession, commission, posting, validation |
| **Migrations** | **Flyway** (per service) | Schema + SPs versioned |
| **ORM** | Spring Data JPA (reads) + **JdbcTemplate** (SP calls) | No business logic in entities |
| **Cache** | Redis | Sessions, idempotency keys |
| **Object storage** | S3 / Azure Blob | Treaty documents, bordereaux |
| **Messaging** | Redis Streams → RabbitMQ (Phase B+) | Outbox pattern |
| **Batch jobs** | Camunda timers + Spring `@Scheduled` | Renewals, closings |
| **Identity** | JWT (dev) → Keycloak / Entra ID | OIDC, tenant claims |
| **Observability** | OpenTelemetry + Micrometer + Prometheus | Trace Camunda correlation IDs |
| **CI/CD** | GitHub Actions | Per-service Maven pipelines |
| **IaC** | Terraform + Helm | K8s-ready |
| **Testing** | JUnit 5, Testcontainers, Playwright | Backend >80% coverage gate |
| **Analytics export** | DBT / SQL views → tenant lake | BRD §21 |

---

## Language boundaries (strict)

| Language | Allowed in |
|----------|------------|
| **Java** | tenant, master-data, treaty, cession, policy-integration, claims, accounting, workflow, document, api-gateway |
| **Python** | `ai-service` only |
| **SQL/PLpgSQL** | All financial & cession business rules |
| **TypeScript** | `frontend/` |

---

## Camunda 8 — fixed role

| Use Camunda for | Do NOT use Camunda for |
|-----------------|----------------------|
| Treaty activation maker-checker | Premium calculation formulas → **use SPs** |
| UW treaty-change approval | XOL layer mathematics → **use SPs** |
| Financial transaction approval → OF | Cession percentage computation → **use SPs** |
| Burning cost simulate-then-approve gate | Data persistence (PostgreSQL) |
| Cash call approval chain | Report SQL generation |
| Treaty renewal batch orchestration | |

### Camunda workers (Java)

```yaml
workflow-service:
  job_workers:
    - validate-treaty      # calls treaty.sp_validate_treaty
    - post-activation-ft     # calls accounting SP
    - run-cession            # calls cession.sp_calculate_cession
    - send-notification      # email adapter
```

### Process definition storage

```
camunda/
└── processes/
    ├── treaty-approval.bpmn
    ├── treaty-renewal-batch.bpmn
    ├── uw-treaty-approval.bpmn
    ├── financial-transaction-approval.bpmn
    ├── burning-cost-approval.bpmn
    ├── cash-call.bpmn
    └── tenant-provisioning.bpmn
```

---

## PostgreSQL multi-tenancy + stored procedures

```sql
-- Every business table
CREATE TABLE treaty.treaties (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES platform.tenants(id),
    reference VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by UUID,
    updated_at TIMESTAMPTZ,
    updated_by UUID,
    UNIQUE (tenant_id, reference)
);

ALTER TABLE treaty.treaties ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON treaty.treaties
    USING (tenant_id = current_setting('app.tenant_id', true)::uuid);

-- Business rule in database
CREATE OR REPLACE FUNCTION treaty.sp_validate_treaty(
    p_tenant_id UUID,
    p_treaty_id UUID
) RETURNS JSONB LANGUAGE plpgsql AS $$
BEGIN
    -- consistency rules (BRD §5.3)
    ...
END;
$$;
```

Java service sets tenant context per request, then calls SP via `JdbcTemplate`.

---

## Frontend ↔ backend

| Pattern | Implementation |
|---------|----------------|
| Domain screens | React MUI → API Gateway → microservice |
| Human tasks | React embed Tasklist OR workflow inbox API |
| Process start | treaty-service → workflow-service → Zeebe |
| AI assistant | React → **ai-service (Python)** → read-only domain APIs |

---

## Local development stack (docker-compose)

```yaml
services:
  postgres:     # PostgreSQL 16
  redis:        # Redis 7
  zeebe:        # Camunda Zeebe 8.x
  operate:      # Camunda Operate
  tasklist:     # Camunda Tasklist
  api-gateway:  # Spring Boot
  tenant-service:
  workflow-service:
  ai-service:   # Python — optional profile
```

---

## Deprecated (do not use for new code)

| Deprecated | Replacement |
|------------|-------------|
| `reinsurance-backend/` FastAPI monolith | Java microservices |
| Python domain APIs | Java Spring Boot |
| Python Camunda workers (`pyzeebe`) | Java Spring Zeebe |
| SQLAlchemy + Alembic | Flyway + JPA |
| In-memory `store` dict | PostgreSQL + seed SPs |
| `core-api/` (Python) | `services/*` (Java) |

---

## Non-goals (tech)

- Python for treaty/cession/claims/accounting
- Business logic duplicated in Java AND stored procedures (SP is source of truth for calculations)
- Camunda 7 monolith
- Per-tenant Camunda cluster
- MongoDB for financial data
