# 15 — Week 2 Technical Summary

**Date:** 2026-06-13  
**Focus:** Master data + treaty components, Camunda foundation, MUI platform shell

---

## Deliverables

| # | Component | Port | Status |
|---|-----------|------|--------|
| 1 | `master-data-service` (`apex.master-data`) | 8082 | Done |
| 2 | `treaty-service` (`apex.treaty`) | 8083 | Done |
| 3 | `workflow-service` (`apex.workflow`) | 8084 | Done |
| 4 | `treaty-approval.bpmn` + Java workers | — | Done |
| 5 | API gateway routes + CORS | 8080 | Done |
| 6 | React MUI `PlatformAppBar` + tenant context | 5173 | Done |
| 7 | Treaties + Reinsurers → platform API | — | Done |
| 8 | `treaty.sp_activate_treaty` (Flyway V009) | — | Done |

---

## API catalog (Week 2)

| Method | Path | Service |
|--------|------|---------|
| GET | `/api/master/reinsurers` | master-data |
| GET | `/api/master/brokers` | master-data |
| GET | `/api/master/lines-of-business` | master-data |
| GET | `/api/treaties` | treaty |
| GET | `/api/treaties/{id}` | treaty |
| POST | `/api/treaties` | treaty |
| POST | `/api/treaties/{id}/validate` | treaty → SP |
| POST | `/api/treaties/{id}/submit-for-activation` | treaty → workflow |
| POST | `/api/workflow/treaties/{id}/activation` | workflow |

All require header: `X-Tenant-Id: 11111111-1111-1111-1111-111111111111`

---

## Camunda design

```mermaid
flowchart LR
    UI[React] --> TS[treaty-service]
    TS --> WF[workflow-service]
    WF -->|ZEEBE_ENABLED=true| ZB[Zeebe]
    WF -->|fallback| SP[treaty.sp_activate_treaty]
    ZB --> W1[validate-treaty worker]
    ZB --> W2[activate-treaty worker]
    W1 --> SP
    W2 --> SP
```

**Dev default:** `ZEEBE_ENABLED=false` — synchronous activation via stored procedures.  
**With Docker:** set `ZEEBE_ENABLED=true` when Zeebe is up.

---

## Run Week 2 stack

```bash
docker compose up -d postgres redis   # minimal; add zeebe for full workflow

# Terminal 1 — migrations (if not yet applied)
cd services/tenant-service && mvn spring-boot:run

# Terminals 2–5
cd services/master-data-service && mvn spring-boot:run
cd services/treaty-service && mvn spring-boot:run
cd services/workflow-service && mvn spring-boot:run
cd services/api-gateway && mvn spring-boot:run

# Frontend
npm install && npm run dev
```

---

## Week 3 preview

- Treaty header wizard (create + participants UI)
- Treaty layers / clauses screens
- Hook: `treaty.before-validate` tenant registration UI
- Configuration admin (read `platform.configuration_entries`)
- Embed Camunda Tasklist for reviewer/approver tasks
