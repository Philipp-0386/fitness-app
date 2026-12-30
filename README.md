# Fitness App

A backend-focused fitness tracking application, with the idea to go beyond a simple CRUD app by adding domain logic such as one-rep-max prediction. This is a personal side project i maintain besides uni.

Status:
The app runs permanently in production, v1.0.0 is the first versioned release. Workout tracking is fully functional: the core domain slices `exercise`, `routine`, `program` and `workout` are available in the backend and in the mobile-first frontend. Not every feature is finished yet, but the app can be used for tracking end to end. The schema is managed by Flyway with forward-only migrations, and token based authentication works including token refresh and revocation. For more insights on the domain,[ here](/docs/domain_notes.md).

The application is deployed under [avren.fit](https://avren.fit/) (the former address fit.ringelkamp.dev redirects there), but signups are currently fully closed. The deployed version is the latest entry under [Releases](https://github.com/Philipp-0386/fitness-app/releases).

Current focus:
Analytics (the `analytics` slice) and bug fixes.

[For more insights](././docs/general_planning.md#what-now)

Architecture:

[System, backend slices and domain model](/docs/architecture.md)

---

# Requirements

- Docker & Docker compose
- Java 21+
- Node.js 24+
- Maven (optional, wrapper included)

# Tech Stack

- PostgreSQL 17
- Spring Boot 4.x
- Next.js 16.x

---

# Setup Guide

(Reference Point: 23.09.2026)

Everything is defined in the root `compose.yaml`. Copy `.env.example` to `.env` and fill
in the secrets first; all three services read from that single file.

## Option A: full stack in Docker

```
docker compose --profile full up -d --build
```

Starts database, backend and frontend. The frontend is then reachable on
http://localhost:3000, the backend on http://localhost:8080. No IntelliJ run
configuration and no `npm run dev` needed.

Startup order is enforced: the backend waits for the database healthcheck, then
migrates the schema with Flyway before `ddl-auto: validate` checks the entities
against it. The frontend waits for `/actuator/health` on the backend.

## Option B: database only (IntelliJ workflow)

```
docker compose up -d
```

Without `--profile full` only the `db` service starts; backend and frontend are run
from IntelliJ / `npm run dev` as before. Note that those read their own
`backend/.env` and `frontend/.env.local`, which must stay in sync with the root `.env`.

The IntelliJ run configuration needs `SPRING_PROFILES_ACTIVE=dev`. Without it the
backend migrates the schema and the reference data, but no test users — so there is
nothing to log in with.

## Database notes

The schema is owned by Flyway and migrates itself when the backend starts. The
migrations live in `backend/src/main/resources/db/` — see the README there for the
layout and the rules.

- The database container starts empty. Nothing is mounted into
  `/docker-entrypoint-initdb.d` anymore.
- Test users (`max12`, `lena_lifts`, etc., all with the password `NewPassword1`) come from
  the `dev` Flyway location and require `SPRING_PROFILES_ACTIVE=dev`.
  `compose.yaml` sets that by default; a deployed environment must not.
- Reset: `docker compose down -v` followed by `up`. Dropping the `pgdata` volume is
  the reset — the next startup migrates from scratch.
- Schema changes are new migration files. Editing a migration that has already run
  makes Flyway refuse to start.

## Deployment

The production stack runs on a single server from the same `compose.yaml`, extended by
`compose.prod.yaml`:

- `SPRING_PROFILES_ACTIVE=prod`, so the dev test users are never loaded.
- No app ports are published. Caddy (`Caddyfile`) is the only entry point on 80/443,
  terminates TLS with an automatic certificate and proxies to the frontend.
- The server's `.env` sets `COMPOSE_FILE=compose.yaml:compose.prod.yaml`, so a plain
  `docker compose up -d` starts the prod stack.
- The server does not build. Pushing a version tag (`v*`) builds the images in GitHub
  Actions, pushes them to GHCR and creates a GitHub Release; the server pulls them.
  Details in [docs/deployment.md](docs/deployment.md#deploying).

The `prod` profile seeds two accounts (`admin` and one regular user) from the `prod`
Flyway location. Their bcrypt hashes come from `SEED_ADMIN_PASSWORD_HASH` and
`SEED_USER_PASSWORD_HASH` in `.env`; compose refuses to start without them. Details in
the README under `backend/src/main/resources/db/`.

To run the prod configuration locally (fresh volume required, Caddy left out), set
`LOG_DRIVER=json-file` in `.env` first, because Docker Desktop has no journald:

```
docker compose --profile full down -v
docker compose -f compose.yaml -f compose.override.yaml -f compose.prod.yaml --profile full up -d --build db backend frontend
```

For more [details](/docs/deployment.md).

## Networking

Inside the compose network, services address each other by service name, not localhost:
`jdbc:postgresql://db:5432/...` and `http://backend:8080`. Both are injected by
`compose.yaml`, so the images stay environment-independent.

## Logs

All services log to stdout only (`docker compose logs -f backend`); Spring writes no log file.
Locally Docker keeps them with its default driver. In production, `compose.prod.yaml` sets the
`journald` logging driver for every service, and journald deletes entries after 14 days
(see [deployment](/docs/deployment.md#server)). Older entries are available via
`journalctl CONTAINER_NAME=fitness-app-backend-1`.
