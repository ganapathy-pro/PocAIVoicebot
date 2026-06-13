# APEX FS-AI V10 — Insurance Core Platform

**APEX Financial Services AI** — multi-tenant SaaS insurance core with SAP FS-RI–class outward reinsurance.

## Planning documentation

**Full SAP-class RI system plan (SaaS + Camunda):**

```
docs/planning/
├── README.md                    ← start here
├── 01-vision-and-scope.md
├── 02-saas-architecture.md      ← Camunda-centric SaaS topology
├── 03-technology-stack.md       ← fixed tech choices
├── 04-domain-model.md
├── 05-module-map-sap-parity.md
├── 06-phased-delivery.md
├── 07-sprint-roadmap.md
├── 08-camunda-workflows.md      ← BPMN process catalogue
├── 09-current-state-gap.md
└── 10-open-decisions.md
```

BRD epic decomposition: `~/Dropbox/.../adnic/Reinsurance/pm-agent/outputs/`

## Product modules

| Module | Description |
|--------|-------------|
| **Policy Administration** | Life, Non-life, Medical |
| **Outward Reinsurance** | Treaty, Fac, XOL, cessions, claims |
| **AI Assistant** | Speech LLM underwriting support |

## Quick start

### Backend

```bash
cd reinsurance-backend
./start.sh
```

API: **http://localhost:8100** · Docs: **http://localhost:8100/docs**

### Frontend

```bash
npm install
cp .env.example .env
npm run dev
```

Open **http://localhost:5173**

### Environment

```env
VITE_APEX_FS_AI_API=http://localhost:8100
```

## Project path

```
ApexAI3/APEX-FS-AI/CoverIS/
```

> **Note:** After rebrand, run `./start.sh` from `reinsurance-backend`. If venv breaks after moving folders: `rm -rf .venv && ./start.sh`

## Naming history

| Generation | Name |
|------------|------|
| v0 | PocAIVoicebot |
| v1 | CoverIS |
| **v2** | **APEX FS-AI** |
