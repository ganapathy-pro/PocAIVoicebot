# Mac → GitHub → Windows (Acer Predator) Setup

Move APEX FS-AI development from **Mac Cursor** to **Windows Cursor** via GitHub.

---

## Part 1 — On your Mac (push code)

### 1. Open Terminal in the project folder

```bash
cd "/Users/adnic/Dropbox/dt31/rapigator/airdropscopy/AIFactory/ApexAI3/APEX-FS-AI/CoverIS"
```

> **Tip:** Prefer a non-Dropbox path long-term (`~/Projects/APEX-FS-AI`) to avoid sync conflicts. For now, pushing from Dropbox is fine.

### 2. Check what will be committed

```bash
git status
git remote -v
```

Current remote (from your repo):

```
https://github.com/ganapathy-pro/PocAIVoicebot.git
```

You can keep this repo and rename it on GitHub later to **APEX-FS-AI**, or create a new repo (see Part 1B).

### 3. Stage and commit

```bash
git add .
git status   # confirm no .env or node_modules listed
git commit -m "$(cat <<'EOF'
APEX FS-AI platform foundation: component-based Java microservices.

Week 1–2: platform-kernel, tenant/master-data/treaty/workflow services,
PostgreSQL Flyway schema, Camunda BPMN, React MUI shell, planning docs.
EOF
)"
```

### 4. Push to GitHub

```bash
git push -u origin main
```

If GitHub asks for login, use a **Personal Access Token** (not your password):
GitHub → Settings → Developer settings → Personal access tokens → Generate (scope: `repo`).

Or use GitHub CLI:

```bash
gh auth login
git push -u origin main
```

---

## Part 1B — Optional: new GitHub repo (cleaner name)

If you want a fresh repo named `APEX-FS-AI`:

```bash
gh repo create ganapathy-pro/APEX-FS-AI --private --source=. --remote=apex --push
```

Or on github.com: **New repository** → name `APEX-FS-AI` → then:

```bash
git remote add apex https://github.com/ganapathy-pro/APEX-FS-AI.git
git push -u apex main
```

---

## Part 2 — On your Acer Predator (Windows)

### 1. Install prerequisites

| Tool | Install |
|------|---------|
| **Git** | https://git-scm.com/download/win |
| **Cursor** | https://cursor.com — sign in with same account as Mac |
| **Java 21** | https://adoptium.net/ (Temurin 21 LTS) |
| **Maven** | https://maven.apache.org/download.cgi or `winget install Apache.Maven` |
| **Node 20+** | https://nodejs.org/ |
| **Docker Desktop** | https://www.docker.com/products/docker-desktop/ |

Verify in **PowerShell**:

```powershell
git --version
java -version
mvn -version
node -v
docker --version
```

### 2. Clone the repo

Use a **local folder**, not OneDrive/Dropbox sync:

```powershell
mkdir C:\dev
cd C:\dev
git clone https://github.com/ganapathy-pro/PocAIVoicebot.git APEX-FS-AI
cd APEX-FS-AI
```

(If you created `APEX-FS-AI` repo, use that URL instead.)

### 3. Open in Cursor

- **File → Open Folder** → `C:\dev\APEX-FS-AI`
- Sign in with the **same Cursor account** as your Mac
- Your chats are account-based; start a **new agent chat** on Windows and paste context (see Part 3)

### 4. Environment file

```powershell
copy .env.example .env
```

Edit `.env` if needed (defaults work for local Docker).

### 5. Start the stack

```powershell
docker compose up -d postgres redis
```

```powershell
mvn clean install -DskipTests
```

Run each service in separate terminals (or use Cursor terminals):

```powershell
cd services\tenant-service
mvn spring-boot:run
```

Repeat for `master-data-service`, `treaty-service`, `workflow-service`, `api-gateway`.

Frontend:

```powershell
npm install
npm run dev
```

Open http://localhost:5173

---

## Part 3 — Continue the agent conversation on Windows

Cursor chats are **per machine/workspace** unless you use shared features. On Windows, open a **new Agent chat** and paste:

```
Project: APEX FS-AI — multi-tenant Reinsurance Outward SaaS (SAP FS-RI style).
Stack: Java 21 Spring Boot microservices, PostgreSQL RLS + stored procedures,
Camunda 8, React MUI. Python only for ai-service (not built yet).

Repo: C:\dev\APEX-FS-AI
Docs: docs/planning/ (especially 13-component-based-architecture.md, 14-week1, 15-week2)

Week 1–2 done: tenant, master-data, treaty, workflow services, gateway, Flyway V001–V009.
Next: Week 3 — treaty wizard, layers/clauses UI, config admin, Tasklist embed.

Demo tenant: 11111111-1111-1111-1111-111111111111 (ADNIC)
```

The agent will read the codebase and planning docs from the cloned repo.

---

## Part 4 — Mac vs Windows differences

| Item | Mac | Windows |
|------|-----|---------|
| Path separator | `/` | `\` |
| Docker | Docker Desktop | Docker Desktop (enable WSL2) |
| Line endings | Git may warn | Run once: `git config core.autocrlf true` |
| Zeebe full stack | `docker compose up -d` | Same; ensure 8GB+ RAM for Elasticsearch |
| Legacy Python API | `reinsurance-backend/` | Optional; platform uses Java services |

---

## Part 5 — Daily workflow (both machines)

```bash
# Before coding
git pull

# After coding
git add .
git commit -m "describe change"
git push
```

On the other machine: `git pull` then continue.

**Never commit:** `.env`, `node_modules/`, `target/`, `.venv/`

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Push rejected | `git pull --rebase origin main` then push again |
| Maven build fails | `java -version` must show 21 |
| Postgres connection refused | `docker compose up -d postgres` |
| Frontend CORS | API gateway must run on `:8080` |
| Dropbox sync conflicts on Mac | Move clone to `~/Projects/APEX-FS-AI` |

---

## Quick reference — service ports

| Service | Port |
|---------|------|
| API Gateway | 8080 |
| tenant-service | 8081 |
| master-data-service | 8082 |
| treaty-service | 8083 |
| workflow-service | 8084 |
| React UI | 5173 |
| PostgreSQL | 5432 |
