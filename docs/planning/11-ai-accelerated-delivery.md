# 11 — AI-Accelerated Delivery Model

## Why Phase A was originally 1–4 months

The original estimate in `06-phased-delivery.md` assumed a **traditional human team**:

| Factor | Traditional assumption | Calendar impact |
|--------|------------------------|-----------------|
| Team size | 4 FTE (2 BE, 1 FE, 1 DevOps/WF) | Baseline |
| Sprint cadence | 2-week sprints × 12 = 24 weeks | ~4 months |
| Meetings / handoffs | Standups, refinement, PR review | ~25% overhead |
| Learning curve | Camunda 8, domain (RI), multi-tenant RLS | 2–4 weeks |
| Ambiguity | Open decisions (doc 10) unresolved | Blocks work |
| UAT cycles | Business sign-off between sprints | 1–2 weeks per phase |
| Procurement | Camunda license, cloud, IdP | Weeks |

**That estimate was not for a single AI agent building with you as product owner.**

---

## Revised model: You + AI as full engineering org

### Roles covered by AI (Cursor agent)

| Role | AI responsibility |
|------|-------------------|
| **Technology architect** | SaaS topology, Camunda boundaries, tenancy, ADRs in `docs/planning/` |
| **CTO / product** | BRD traceability, epic prioritization, scope cuts, tier decisions |
| **Backend developer** | **Java Spring Boot** microservices, Flyway, SP integration |
| **Frontend developer** | React + MUI from PM wireframes |
| **Database developer** | PostgreSQL schema, **RLS + stored procedures**, Flyway |
| **Workflow developer** | BPMN, **Java Zeebe workers**, Tasklist |
| **AI developer** | **Python ai-service only** (RAG, assistant) |
| **QA (partial)** | JUnit + Testcontainers + Playwright |

### Your role (human — cannot be skipped)

| Role | Your responsibility |
|------|---------------------|
| **Product owner** | Approve scope, answer open decisions (doc 10) in same session |
| **Domain SME** | Validate treaty/cession scenarios against BRD |
| **Tester** | Click-through UAT on localhost / staging |
| **Infra owner** | Camunda/cloud accounts, DNS, secrets (or approve AI-proposed docker-compose for dev) |
| **Gatekeeper** | "Yes, merge" / "wrong business rule" — fast feedback loops |

---

## Acceleration factors

| Activity | Traditional | With AI + you |
|----------|-------------|---------------|
| Boilerplate CRUD API | Days | Hours |
| React screens from wireframes | 1–2 weeks/screen | 1–2 days/screen |
| Alembic schema from domain model | 1 week | 1 session |
| BPMN first draft | 1 week | 1 session |
| PM test case → pytest | Manual | Batch import |
| Architecture docs | Weeks | Done (`docs/planning/`) |
| Context switching | High (4 people) | Low (1 thread) |

### What does NOT compress much

- **Camunda infrastructure** — still need Zeebe running (docker-compose helps: 1 day)
- **Business rule correctness** — BRD CAT example, cession math needs your sign-off
- **Multi-tenant security** — RLS must be tested deliberately
- **Finance integration** — real OF adapter needs credentials + tenant config
- **Production hardening** — monitoring, backups, pen test (post-MVP)

---

## Revised Phase A timeline (AI-accelerated)

**Target: 4–6 weeks** of active build (not 4 months), assuming:
- You resolve open decisions within 24–48h when asked
- Dev stack = docker-compose (local Camunda + PostgreSQL)
- MVP Tasklist = embedded iframe acceptable for S7
- Pilot = single tenant first, multi-tenant RLS in S1

| Week | AI delivers | You validate |
|------|-------------|--------------|
| **W1** | docker-compose, **platform-common**, **tenant-service**, **api-gateway**, **workflow-service**, Flyway schema + RLS + seed SPs, treaty-approval BPMN | Smoke test `/health`, `/tenant/current` |
| **W2** | Reinsurer/broker API + UI; treaty header + panel screens | BRD §5.3.1–5.3.2 |
| **W3** | Treaty layers, clauses, cover groups; consistency service | BRD §5.3.3–5.3.5 |
| **W4** | `treaty-activation.bpmn` + workers + Tasklist; activation UI | Maker-checker walkthrough |
| **W5** | Treaty premiums, documents, renewal; policy RI full EPIC-12 | EPIC-12 annex scenario |
| **W6** | Security list, treaty summary, pytest from PM cases, Phase A UAT fixes | Sign-off Phase A |

**Phase A release:** `v10.1.0-treaty` at **week 6**, not month 4.

---

## Revised full programme (AI-accelerated)

| Phase | Original | AI-accelerated | Cumulative |
|-------|----------|----------------|------------|
| **A** Foundation + Camunda | Months 1–4 | **Weeks 1–6** | W6 |
| **B** Ceding engine | Months 4–7 | **Weeks 7–12** | W12 |
| **C** Technical accounting | Months 7–10 | **Weeks 13–18** | W18 |
| **D** Claims ops | Months 10–12 | **Weeks 19–22** | W22 |
| **E** Analytics + receding | Months 12–15 | **Weeks 23–28** | W28 |

**SAP-class MVP (Phases A+B): ~12 weeks** vs original ~7 months.  
**Operational (through Phase C): ~18 weeks** vs ~10 months.

*Assumes continuous AI sessions + your same-day feedback. Gaps in your availability extend calendar time.*

---

## Operating model (how we work)

```mermaid
flowchart LR
    You[You: PO + SME + UAT]
    AI[AI: Arch + FE + BE + DB + WF]
    Docs[docs/planning + pm-agent]
    Code[APEX-FS-AI/CoverIS]

    You -->|decisions + feedback| AI
    Docs --> AI
    AI --> Code
    Code --> You
```

### Per sprint (1 week AI cadence)

1. **Monday scope** — pick 3–5 stories from `07-sprint-roadmap.md` / traceability matrix
2. **AI build** — schema → API → UI → BPMN → tests in one flow
3. **You test** — run `./start.sh` + `npm run dev`, report issues
4. **AI fix** — same thread, no handoff
5. **Friday checkpoint** — mark stories delivered in traceability matrix

### Decision SLA (to stay on 6-week Phase A)

| Decision type | Your response time |
|---------------|-------------------|
| Scope / BRD interpretation | Same day |
| Open decisions doc 10 | Before W1 starts |
| UAT pass/fail | Within 48h of demo |
| Infra (Camunda SaaS vs docker) | W1 day 1 |

---

## What to resolve now (unblocks W1)

From `10-open-decisions.md` — minimum for Week 1:

| ID | Decision | Recommended default |
|----|----------|---------------------|
| T1 | Camunda hosting | **docker-compose locally** → Camunda SaaS for staging |
| T2 | Multi-tenancy | **Row-level RLS** (already in plan) |
| D1 | INSIS relationship | **Side-by-side API** (policy webhook later) |
| T6 | Identity (dev) | **Simple JWT mock** → Azure AD before pilot |

Say "use defaults" to start W1 immediately.

---

## Honest limits

AI as your full team **does not** replace:
- Legal / regulatory sign-off
- Production SRE on-call
- Carrier-grade pen test
- 24/7 SLA hosting

It **does** replace the bulk of **design + implementation** work that made Phase A a 4-month human estimate.

---

## Next action

**Start Week 1 (S1):** PostgreSQL + tenant RLS + docker-compose + core-api scaffold.

Reply with:
- `use defaults` — begin W1 with recommended decisions, or
- answers to D1, T1, T6 — then begin W1 tailored.
