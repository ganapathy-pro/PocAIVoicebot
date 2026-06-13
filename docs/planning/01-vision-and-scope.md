# 01 — Vision and Scope

## Vision

Deliver **APEX FS-AI** as a **multi-tenant SaaS** outward reinsurance platform with **SAP FS-RI–class functional depth**: treaty lifecycle, automated ceding, technical accounting, claims recovery, finance bridge, and analytics — without SAP licensing or ABAP dependency.

## What “like SAP” means

Functional parity with **SAP Reinsurance Management (FS-RI)** for **outward** operations:

- Treaty & programme administration (QS, Surplus, XOL, Fac)
- Policy and claim ceding with rules engine
- Technical accounts, commissions, reserves
- Bordereaux, statements of account, month/quarter close
- Loss advice, cash calls, compliance controls
- Workflow-driven approvals (maker-checker, UW sign-off)
- Reporting and data lake export

**Not in scope for parity:** SAP ERP core, SAP BW, SAP proprietary UI frameworks.

## Primary requirements source

| Source | Location |
|--------|----------|
| ADNIC BRD v6.0 | `RI_Outward_BRD_DOCUMENT.pdf` |
| TSD supplements | `OneDrive_2_6-12-2026/` |
| PM epic backlog | `pm-agent/outputs/00-epic-backlog.md` |
| Wave 1 decomposition | `pm-agent/outputs/wave-1-summary.md` |

## In scope (BRD §3.1)

- INSIS-class **outward** proportional & non-proportional reinsurance
- Treaty configuration, activation, renewal, annex
- Policy & claim ceding (PR, NPR, Fac)
- Financial transactions → finance system (OF equivalent per tenant)
- Commission, burning cost, leadership fees
- Loss advice, cash call, policy linkage
- Approved security list
- Azure data lake / Power BI reporting (per-tenant analytics)
- **Camunda workflows** for all BRD authorization paths

## Out of scope (initial SaaS MVP)

| Item | Notes |
|------|-------|
| INSIS Life/Medical core changes | BRD §3.1 — integrate via API only |
| Full inward RI | EPIC-16 — later tier |
| Full IFRS 17 actuarial engine | Hooks only in MVP |
| On-prem single-tenant-only deployment | SaaS first; dedicated tenant option later |

## SaaS product tiers (proposed)

| Tier | Modules | Target customer |
|------|---------|-----------------|
| **Starter** | Treaty view, basic ceding, dashboard | Small carriers, POC |
| **Professional** | Full treaty lifecycle, claim recovery, bordereaux | Mid-size insurers |
| **Enterprise** | + Finance bridge, burning cost, lake analytics, Camunda custom BPMN | Large carriers (ADNIC-class) |

## Success criteria (programme level)

1. Tenant can onboard, configure reinsurers, create and **activate** a treaty via Camunda workflow.
2. Policy registration triggers **correct cession** (PR + NPR types per BRD §8).
3. Claim payment produces **recovery allocation** with reinstatement where configured.
4. Month-end produces **financial transactions** approved via workflow before finance export.
5. **Tenant data isolation** verified by security audit.
6. BRD CAT example (§8.5) passes automated regression suite.

## Stakeholder sign-off (from BRD)

| Role | Interest |
|------|----------|
| VP Reinsurance | Treaty, ceding, analytics |
| Commercial Lines Operations | Policy RI conditions (EPIC-12) |
| Finance / Accounting | EPIC-07 closings, OF postings |
| Risk | EPIC-06 risk profile, EPIC-08 security list |
