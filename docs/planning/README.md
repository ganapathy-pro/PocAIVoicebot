# APEX FS-AI — SAP-Class Outward RI System Plan

**Product:** APEX FS-AI V10 (SaaS)  
**Target:** SAP FS-RI–class outward reinsurance platform  
**Requirements source:** ADNIC BRD v6.0 (19-Jul-2024) + 17 epics / ~122 stories  
**Status:** Planning (approved for documentation)  
**Last updated:** 2026-06-13

---

## Document index

| # | Document | Purpose |
|---|----------|---------|
| 1 | [01-vision-and-scope.md](./01-vision-and-scope.md) | Goals, SAP parity definition, in/out of scope |
| 2 | [02-saas-architecture.md](./02-saas-architecture.md) | Multi-tenant SaaS topology, Camunda, security |
| 3 | [03-technology-stack.md](./03-technology-stack.md) | Fixed tech choices (Camunda, PostgreSQL, etc.) |
| 4 | [04-domain-model.md](./04-domain-model.md) | Entities, relationships, tenant boundaries |
| 5 | [05-module-map-sap-parity.md](./05-module-map-sap-parity.md) | SAP FS-RI capability → APEX modules → BRD epics |
| 6 | [06-phased-delivery.md](./06-phased-delivery.md) | Phases A–E, exit criteria, timelines |
| 7 | [07-sprint-roadmap.md](./07-sprint-roadmap.md) | 2-week sprints S1–S15 |
| 8 | [08-camunda-workflows.md](./08-camunda-workflows.md) | BPMN processes, workers, human tasks |
| 9 | [09-current-state-gap.md](./09-current-state-gap.md) | Prototype vs target gap analysis |
| 10 | [10-open-decisions.md](./10-open-decisions.md) | Decisions required before build |
| 11 | [11-ai-accelerated-delivery.md](./11-ai-accelerated-delivery.md) | **AI team model — revised timelines (4–6 weeks Phase A)** |
| 12 | [12-microservices-java-sp-architecture.md](./12-microservices-java-sp-architecture.md) | **Microservices + Spring Boot + PostgreSQL SPs; Python AI-only** |
| 13 | [13-component-based-architecture.md](./13-component-based-architecture.md) | **Component registry, SAP-style config + hooks** |
| 14 | [14-week1-technical-summary.md](./14-week1-technical-summary.md) | Week 1 deliverables and verification |
| 15 | [15-week2-technical-summary.md](./15-week2-technical-summary.md) | Week 2 — master-data, treaty, workflow, MUI |

---

## Delivery timeline (two estimates)

| Model | Phase A | Full MVP (A+B) | See |
|-------|---------|----------------|-----|
| Traditional 4 FTE team | 4 months | ~7 months | [06-phased-delivery.md](./06-phased-delivery.md) |
| **AI + you (recommended)** | **4–6 weeks** | **~12 weeks** | [11-ai-accelerated-delivery.md](./11-ai-accelerated-delivery.md) |

---

## Related artefacts (PM agent)

BRD decomposition (epics, stories, AC, wireframes, tests):

```
~/Dropbox/.../adnic/Reinsurance/pm-agent/outputs/
├── 00-epic-backlog.md
├── wave-1-summary.md
├── traceability-matrix.md
└── epics/EPIC-01, EPIC-04, EPIC-12
```

---

## Quick summary

| Dimension | Choice |
|-----------|--------|
| Delivery model | **Multi-tenant SaaS** |
| Architecture | **Component-based microservices** |
| Extensibility | **Configuration + hooks** (SAP customizing path) |
| Domain backend | **Java 21 + Spring Boot 3.4** |
| Business logic | **PostgreSQL stored procedures** |
| AI backend | **Python 3.13** (`ai-service` only) |
| Workflow engine | **Camunda 8** + **Java Zeebe workers** |
| Frontend | React / TypeScript / Material UI |
| BRD alignment | 17 epics → 5 delivery phases |

---

## Naming history

| Generation | Name |
|------------|------|
| v0 | PocAIVoicebot |
| v1 | CoverIS |
| **v2 (current)** | **APEX FS-AI** |
