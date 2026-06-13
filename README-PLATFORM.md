# APEX FS-AI Platform — Local Development

## Prerequisites

- Java 21+
- Maven 3.9+
- Docker & Docker Compose
- Node 20+ (frontend, separate)

## Quick start

### 1. Start infrastructure

```bash
docker compose up -d
```

Services:

| Service | URL | Purpose |
|---------|-----|---------|
| PostgreSQL | `localhost:5432` | Domain DB + stored procedures |
| Redis | `localhost:6379` | Cache / sessions |
| Zeebe | `localhost:26500` | Camunda workflow broker |
| Operate | http://localhost:8088 | Process monitoring |
| Tasklist | http://localhost:8089 | Human tasks |

### 2. Build platform

```bash
mvn -q clean install -DskipTests
```

### 3. Run services (Week 2)

```bash
# 1) Apply Flyway migrations + seed (run once, or after new migrations)
cd services/tenant-service && mvn spring-boot:run   # :8081 — stop after healthy

# 2) Domain components (separate terminals)
cd services/master-data-service && mvn spring-boot:run   # :8082
cd services/treaty-service && mvn spring-boot:run        # :8083
cd services/workflow-service && mvn spring-boot:run      # :8084
cd services/api-gateway && mvn spring-boot:run           # :8080
```

### 4. Frontend

```bash
npm install && npm run dev   # :5173 — MUI platform bar + treaty/reinsurer APIs
```

### 5. Verify

```bash
curl http://localhost:8081/health
curl -H "X-Tenant-Id: 11111111-1111-1111-1111-111111111111" \
  http://localhost:8080/api/treaties
curl -H "X-Tenant-Id: 11111111-1111-1111-1111-111111111111" \
  http://localhost:8080/api/master/reinsurers
```

## Demo tenant

| Field | Value |
|-------|-------|
| Tenant ID | `11111111-1111-1111-1111-111111111111` |
| Slug | `adnic` |
| Company | ADNIC |
| Demo treaty | `ADNIC/QS/MOTOR/2025` |

## Architecture

- **Component-based** — see `docs/planning/13-component-based-architecture.md`
- **Java Spring Boot** — domain microservices
- **PostgreSQL SPs** — business rules in database
- **Python** — `ai-service` only (not in W1 scaffold)

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `apex_fs_ai` | Database name |
| `DB_USER` | `apex` | Database user |
| `DB_PASSWORD` | `apex` | Database password |

Copy `.env.example` to `.env` for overrides.
