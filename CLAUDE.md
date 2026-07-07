# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Cellular Automata Simulation and Learning Platform — a web application for visualizing and learning about cellular automata. Features 5 models: Game of Life, Rule 30, Rule 110, Langton's Ant, and Brian's Brain.

## Directory Structure

```
client/         Angular 21 frontend
server/         Spring Boot 3.5 backend
infra/          Docker Compose, AWS scripts
docs/           Project documentation
```

## Commands

### Frontend (Angular 21)

```bash
cd client
npm start          # Development server at http://localhost:4200
npm run build      # Production build to dist/
ng test            # Unit tests with Vitest
```

### Backend (Spring Boot 3.5)

```bash
cd server
mvn spring-boot:run          # Dev server at http://localhost:8080
mvn package -DskipTests      # JAR build to target/
```

### Docker Compose

```bash
cd infra
docker compose up --build    # Full stack: frontend, backend, mysql
```

## Architecture

### Frontend (Angular 21, standalone component)

The entire application is a single standalone component at `client/src/app/app.ts`. Key architecture points:

- **State**: Single `App` component holds all simulation state (`cells: number[][]`, `history`, `ant`, `activeModel`)
- **Grid dimensions**: `ROWS = 36`, `COLS = 54` (constant, defined at top of app.ts)
- **Rendering**: Canvas 2D for simulation grid, Three.js for 3D history visualization
- **Persistence**: IndexedDB for local fallback, REST API for backend persistence
- **Models defined in**: `MODEL_LIBRARY` array — add new models here
- **Tests defined in**: `TESTS` array
- **Lessons defined in**: `LESSONS` array
- **Simulation logic**: `stepLife()`, `stepRuleNumber()`, `stepLangton()`, `stepBrian()` private methods

### Backend (Spring Boot 3.5 + MyBatis)

Standard layered architecture in `server/src/main/java/edu/fudan/ca/`:

- `controller/` — REST endpoints (PatternController, TestController, ProgressController, etc.)
- `service/` — Business logic, test evaluation, pattern persistence
- `mapper/` — MyBatis data access layer
- `model/` — Database entities
- `dto/` — Request/response DTOs

Database schema in `server/src/main/resources/schema.sql` with these tables:
- `users` — lightweight username table
- `saved_patterns` — user-saved simulation patterns
- `lesson_progress` — learning progress tracking
- `test_attempts` — test submission records
- `simulation_runs` — simulation run summaries

### API Endpoints

| Method | Path | Function |
|--------|------|----------|
| GET | `/api/health` | Health check |
| GET | `/api/tests` | Test scenarios |
| POST | `/api/tests/{id}/submit` | Submit and evaluate test |
| GET/POST | `/api/patterns` | List/create saved patterns |
| PUT/DELETE | `/api/patterns/{id}` | Update/delete pattern |
| GET/POST | `/api/progress` | Learning progress |

### Configuration

- `server/src/main/resources/application.yml` uses Spring profiles:
  - Default: H2 file database (`jdbc:h2:file:./data/cellular`)
  - `mysql` profile: MySQL container connection
- CORS origins configured via `APP_CORS_ALLOWED_ORIGINS` env var

## Important Constants

### Grid
- `ROWS = 36`, `COLS = 54` — used by both frontend and backend test evaluation

### Models
- `'life'` — Game of Life (B3/S23, configurable)
- `'rule30'`, `'rule110'` — 1D elementary cellular automata
- `'langton'` — Langton's Ant with `{row, col, dir}` state
- `'brian'` — Brian's Brain (3 states: dead=0, on=1, dying=2)

### Frontend-Backend Consistency

The backend `TestEvaluationService` duplicates all simulation logic to evaluate test submissions. When modifying simulation rules, update BOTH:
- `client/src/app/app.ts` — simulation methods
- `server/src/main/java/edu/fudan/ca/service/TestEvaluationService.java` — evaluation methods

## Deployment

- `infra/docker-compose.yml` — three services: `mysql`, `backend`, `frontend`
- `client/Dockerfile` — Angular build + Nginx with API proxy
- `server/Dockerfile` — Maven build + JRE runtime

## Development Notes

- Frontend runs on port 4200 in dev mode
- Backend health check: `http://localhost:8080/api/health`
- Frontend gracefully degrades to offline mode if backend unavailable
- IndexedDB provides local persistence when backend is offline
