# Deployment

How the production instance at **https://avren.fit** is set up and deployed. The former address https://fit.ringelkamp.dev redirects there.

Status: live since 2026-09-24. Pushing a version tag builds the images in GitHub Actions, pushes them to GHCR and creates a GitHub Release; the server only pulls them. Deploying on the server is still manual. Automatic deploy via SSH is planned.

Parts of this document are made with AI.

---

## Architecture

```
Browser (HTTPS)
   │
   ▼
Hetzner Cloud Firewall ── allows only TCP 22, 80, 443 (+ ICMP for ping)
   │
   ▼
┌─────────────── VPS (Docker Compose, network: fitness-app_default) ──────────────┐
│                                                                                  │
│  caddy :80/:443  ──►  frontend :3000  ──►  backend :8080  ──►  db :5432          │
│  (published)          (Next.js, BFF)       (Spring Boot)       (PostgreSQL 17)   │
│  TLS termination      not published        not published       not published     │
│                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────┘
```

Only Caddy publishes ports on the host. Frontend, backend and database are reachable exclusively inside the compose network by service name. The browser never talks to the backend directly: the Next.js BFF reads the `httpOnly` auth cookie server-side and forwards the token to Spring as a `Bearer` header.

---

## Infrastructure

| Component           | Choice                                                | Notes                                     |
| ------------------- | ------------------------------------------------------ | ----------------------------------------- |
| Hosting             | Hetzner Cloud, CX23 (2 vCPU x86, 4 GB RAM, 40 GB)     | Shared, cost-optimized line               |
| OS                  | Ubuntu 24.04 LTS                                      | Standard support until 2029               |
| Container runtime   | Docker Engine + Compose plugin                        | Installed from Docker's official apt repo |
| Reverse proxy / TLS | Caddy 2                                               | Automatic HTTPS via Let's Encrypt         |
| Domain / DNS        | `avren.fit` and `ringelkamp.dev`, DNS at Cloudflare   | App on `avren.fit`; `fit.ringelkamp.dev` redirects |

### DNS

Zone `avren.fit`:

| Type | Name  | Target                                  | Proxy                 |
| ---- | ------ | --------------------------------------- | --------------------- |
| A    | `@`   | server IPv4                             | DNS only (grey cloud) |
| AAAA | `@`   | server IPv6 (`::1` of the assigned /64) | DNS only (grey cloud) |
| A    | `www` | server IPv4                             | DNS only (grey cloud) |
| AAAA | `www` | server IPv6                             | DNS only (grey cloud) |

Zone `ringelkamp.dev` (only the records relevant to the app; MX/SPF/DKIM belong to the contact address):

| Type | Name  | Target                                  | Proxy                 |
| ---- | ------ | --------------------------------------- | --------------------- |
| A    | `fit` | server IPv4                             | DNS only (grey cloud) |
| AAAA | `fit` | server IPv6                             | DNS only (grey cloud) |

`fit.ringelkamp.dev` and `www.avren.fit` must keep pointing at the server, because Caddy answers the redirect there.

The Cloudflare proxy is deliberately **off**: TLS is terminated by Caddy on the server.

`.dev` is on the browser HSTS preload list, so `fit.ringelkamp.dev` only works over HTTPS.

### Firewall (Hetzner Cloud Firewall)

| Direction | Protocol | Port | Source        | Purpose                                      |
| --------- | --------- | ---- | ------------- | -------------------------------------------- |
| In        | TCP      | 22   | any IPv4/IPv6 | SSH                                          |
| In        | TCP      | 80   | any IPv4/IPv6 | ACME HTTP-01 challenge + HTTP→HTTPS redirect |
| In        | TCP      | 443  | any IPv4/IPv6 | HTTPS                                        |
| In        | ICMP     | –    | any IPv4/IPv6 | Ping                                         |
| Out       | all      | all  | –             | Updates, image pulls                         |

The cloud firewall sits in front of the VM. This matters because Docker writes its own iptables rules and bypasses host firewalls such as `ufw` for published ports.

---

## Server

- SSH login **by key only** (ed25519). Password and keyboard-interactive auth disabled, root login disabled. Config lives in `/etc/ssh/sshd_config.d/00-hardening.conf`; the `00-` prefix makes it win over cloud-init's `50-cloud-init.conf`, since sshd takes the first value per option.
- Day-to-day work as a **non-root sudo user**, who is also in the `docker` group (effectively root-equivalent; acceptable on a single-user server).
- **Unattended security upgrades** enabled (`apt-daily*.timer`). Reboots are not automatic; check `/var/run/reboot-required`.
- **2 GB swap file** (`/swapfile`, registered in `/etc/fstab`), originally a buffer for the Maven and Next.js builds on 4 GB RAM. The builds now run in GitHub Actions; the swap stays as a general buffer.
- The Hetzner web console is the fallback if SSH ever locks out.
- **journald retention**: all container logs end up in the host journal (see [Logging](#logging)). `/etc/systemd/journald.conf.d/retention.conf`:

  ```ini
  [Journal]
  MaxRetentionSec=13day
  MaxFileSec=1day
  ```

  journald deletes whole journal files only. Rotating daily and dropping files older than 13 days keeps every entry for at most 14 days, as promised in the privacy policy. Apply with `sudo systemctl restart systemd-journald`.

---

## Compose layout

Three files, layered:

| File                    | Loaded when                                                     | Purpose                                                                                |
| ----------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `compose.yaml`          | always                                                          | Base definition of `db`, `backend`, `frontend`. **No published ports.**                |
| `compose.override.yaml` | automatically, when no `-f` / `COMPOSE_FILE` is set (local dev) | Publishes 5432 / 8080 / 3000 for IntelliJ and `npm run dev`                            |
| `compose.prod.yaml`     | explicitly, on the server                                       | Sets `SPRING_PROFILES_ACTIVE=prod`, requires the seed hashes, adds the `caddy` service, sets the `journald` logging driver for all services |

Ports are intentionally absent from the base file: Compose **appends** list fields like `ports` when merging, so an overlay could never remove them.

On the server, the root `.env` selects the production stack:

```
COMPOSE_FILE=compose.yaml:compose.prod.yaml
COMPOSE_PROFILES=full
```

Setting `COMPOSE_FILE` also prevents `compose.override.yaml` from being merged, so the dev ports stay closed. With these two lines, a plain `docker compose up -d` starts the full production stack.

Verification:

```bash
docker compose config | grep -A1 published   # must show only 80 and 443
docker compose config --services             # db, backend, frontend, caddy
```

### Volumes

| Volume         | Content                         | Loss means                                                      |
| -------------- | -------------------------------- | --------------------------------------------------------------- |
| `pgdata`       | PostgreSQL data                 | **All user data gone**                                          |
| `caddy_data`   | TLS certificates + ACME account | New certificate on next start (Let's Encrypt rate limits apply) |
| `caddy_config` | Caddy autosaved config          | Nothing critical                                                |

### Logging

There is exactly one log sink, so the 14-day deletion promised in the privacy policy is enforced by a single time-based mechanism:

- Spring logs to stdout only (no `logging.file.*`, no log volume).
- `compose.prod.yaml` sets `logging.driver: journald` for `db`, `backend`, `frontend` and `caddy` via the `x-logging` extension field. Without the overlay the default driver stays. To run the overlay locally, `LOG_DRIVER=json-file` in `.env` replaces journald, which Docker Desktop does not have; the server never sets it.
- journald on the host deletes entries after 14 days (see [Server](#server)).

What ends up in the logs, and what the privacy policy therefore states:

- Caddy writes no access logs, because the Caddyfile has no `log` directive. Regular requests leave no trace.
- When Caddy fails to serve a request (e.g. `reverse_proxy` cannot reach the frontend during a rebuild), it logs an `http.log.error` entry that contains `remote_ip`, `client_ip`, the URI and the request headers including `User-Agent`. Verified on 2026-09-29 by stopping the frontend and sending a request.
- Spring, Next.js and Postgres log no client IPs. Application logs carry at most the pseudonymous user id.

Adding a `log` directive, request logging in Spring or anything else that stores IPs requires updating the privacy policy (`frontend/src/features/legal/ui/PrivacyPolicy.tsx` and `other/datenschutzerklaerung.html`).

Reading logs:

```bash
docker compose logs -f backend                                  # works with the journald driver too
journalctl CONTAINER_NAME=fitness-app-backend-1 --since "3 days ago"
```

---

## Caddy

`Caddyfile` (repo root, mounted read-only into the container):

```
avren.fit {
    encode zstd gzip
    header { ... }
    reverse_proxy frontend:3000
}

fit.ringelkamp.dev, www.avren.fit {
    redir https://avren.fit{uri}
}
```

- A real domain as site address enables Automatic HTTPS: certificate issuance via ACME HTTP-01, renewal (ARI-guided, well before the 90-day expiry) and HTTP→HTTPS redirect.
- The second block redirects the former address and `www` to `avren.fit`, keeping path and query. It is a temporary `302` for now; switch to `redir ... permanent` (`301`) once the new domain is settled, since browsers cache `301` aggressively.
- Cookies and installed PWAs are bound to the origin. After the move to `avren.fit` (2026-11-24), users had to log in again and re-add the iOS home-screen app from the new address.
- Caddy adds `X-Forwarded-For` and `X-Forwarded-Proto: https`.
- Caddy → frontend traffic is plain HTTP, but never leaves the host's Docker network.
- The admin API (`:2019`) is not published.
- HTTP/3 is not in use (`443/udp` is neither published nor allowed in the firewall).

After editing the Caddyfile, use `docker compose restart caddy` instead of `caddy reload`: the file is a single-file bind mount, and editors that replace the inode on save would leave the container reading the old version.

Sign-up is not handled by Caddy (see [Sign-up](#sign-up)).

---

## Backend configuration

### Spring profiles and Flyway

| Profile                   | Flyway locations          | Extra                                                           |
| ------------------------- | -------------------------- | --------------------------------------------------------------- |
| (base) `application.yaml` | `db/migration`            | Schema and reference data                                       |
| `dev`                     | `db/migration`, `db/dev`  | Test users (seed at `V9001`), `out-of-order: true`, SQL logging |
| `prod`                    | `db/migration`, `db/prod` | Repeatable seed `R__prod_seed_users.sql` for two accounts       |

- The prod seed is idempotent (`ON CONFLICT DO NOTHING`) and repeatable, so prod keeps a strictly increasing version history without `out-of-order`.
- Password hashes for the seeded accounts are **not in the repo**. They come from `SEED_ADMIN_PASSWORD_HASH` and `SEED_USER_PASSWORD_HASH` as Flyway placeholders. `compose.prod.yaml` uses `${VAR:?}` so the stack refuses to start without them.
- Changing a hash later does not change an existing account (insert skipped on conflict).
- **A database created with the `dev` profile cannot be switched to `prod`**: `V9001` is recorded in `flyway_schema_history` but missing from the prod locations, so Flyway validation fails.

### Sign-up

Sign-up needs an invite code. Only the admin creates invites (`POST /backend/admin/invites`, Me page), each with a number of uses and an expiry. `SignUpService.createUser` locks the invite row, accepts the code only while it has free uses and has not expired, and records which account used it. Unknown, used up and expired codes all answer `400` with code `INVITE_CODE_INVALID`.

| Where                  | `app.signup.enabled`                                   |
| ---------------------- | ------------------------------------------------------ |
| `application.yaml`     | `false`                                                |
| `application-dev.yaml` | `true`                                                 |
| `compose.prod.yaml`    | `APP_SIGNUP_ENABLED`, default `false` if not in `.env` |

The flag is the kill switch. To close sign-up in prod, set `APP_SIGNUP_ENABLED=false` in `.env` (or remove it) and run `docker compose up -d`. `SignUpService.createUser` checks the flag before the invite code, so a request neither creates an account nor uses up an invite nor reveals whether a username is taken. The backend answers `403` with code `SIGNUP_DISABLED` and logs a warning with the request path only (no IP).

The `/signup` page itself stays reachable while the flag is off; submitting the form then shows "Sign-ups are currently closed". Any change to who can sign up must be matched in the privacy policy first.

### Auth cookies

Set by the Next.js BFF in `app/api/login/route.ts`:

- `httpOnly: true`, `sameSite: 'lax'`, `path: '/'`
- `secure: process.env.NODE_ENV === 'production'` — the frontend runtime image sets `NODE_ENV=production`, so cookies are `Secure` in the container and plain in `npm run dev`.

### Environment variables (server `.env`)

Values are never committed. The server copy has mode `600`.

| Variable                                              | Purpose                                                                        |
| ----------------------------------------------------- | ------------------------------------------------------------------------------- |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`   | Database; only applied when `pgdata` is first created                          |
| `JWT_SECRET`                                          | HS512 signing key, ≥ 64 bytes (generated with `openssl rand -hex 64`)          |
| `API_DOCS_ENABLED`                                    | `false` in prod (Swagger UI / `/v3/api-docs` off)                              |
| `SPRING_PROFILES_ACTIVE`                              | `prod` (also forced by `compose.prod.yaml`)                                    |
| `SEED_ADMIN_PASSWORD_HASH`, `SEED_USER_PASSWORD_HASH` | bcrypt hashes, **single-quoted** so Compose does not interpolate the `$` signs |
| `COMPOSE_FILE`, `COMPOSE_PROFILES`                    | Select the prod overlay and the `full` profile                                 |

Generating a bcrypt hash (leading space keeps it out of shell history):

```bash
 docker run --rm httpd:alpine htpasswd -nbBC 10 "" 'PASSWORD' | tr -d ':\n'; echo
```

`docker compose config` prints `$` as `$$`; that is escaping in the output only.

---

## Deploying

### Images

The `Release` workflow (`.github/workflows/release.yml`) runs on every pushed tag matching `v*`. It builds the backend and frontend images, pushes them to GHCR as `ghcr.io/philipp-0386/fitness-app-<service>`, tagged `latest` and with the version (e.g. `v1.2.0`), and then creates a GitHub Release with generated notes listing the PRs since the previous tag. The latest release is the version running in production.

The workflow does not run tests itself and does not check the branch. Tag only commits on `main` whose CI run is green. Versions follow `vMAJOR.MINOR.PATCH`: MAJOR for changes that break existing data or workflows, MINOR for new features, PATCH for fixes. The first release is `v1.0.0`.

`compose.yaml` names these images next to `build:`. `docker compose pull` fetches them, `docker compose up -d --build` still builds locally. `IMAGE_TAG` in `.env` selects a tag other than `latest`.

The packages are private, so the server is logged in to GHCR once with a classic personal access token that has only `read:packages`:

```bash
echo "<token>" | docker login ghcr.io -u philipp-0386 --password-stdin
```

When the token expires, `docker compose pull` fails until a new one is set.

### Regular update

1. Tag the current `main` and push the tag:

```bash
git checkout main
git pull
git tag v1.2.0
git push origin v1.2.0
```

2. Wait until the `Release` workflow is green.
3. On the server:

```bash
cd ~/fitness-app
git pull
docker compose pull
docker compose up -d
docker compose ps
docker image prune -f
```

Never use `--build` on the server: it would build locally again and overwrite the pulled `latest` image.

Changes are always made locally, committed and pushed. The server only pulls; nothing is edited there permanently.
### Fresh setup on a new server

1. Create the VM with SSH key, attach the firewall above.
2. Harden SSH, create the sudo user, add swap, install Docker (official repo).
3. `git clone` the repo, `cp .env.example .env`, fill in secrets and the `COMPOSE_*` lines, `chmod 600 .env`.
4. Point the `A` / `AAAA` records of `@` and `www` (zone `avren.fit`) and of `fit` (zone `ringelkamp.dev`) to the new IPs (DNS only).
5. `docker compose config | grep -A1 published` → only 80 and 443.
6. Log in to GHCR (see [Images](#images)), then `docker compose pull`, `docker compose up -d` and `docker compose logs caddy` until `certificate obtained successfully` for all three names.

### Rollback

- Code: set `IMAGE_TAG=<previous-version>` (e.g. `v1.1.0`) in `.env`, then `docker compose pull` + `docker compose up -d`. Remove the line again afterwards, otherwise the next deploy stays on that version.
- Flyway migrations are forward-only: rolling back the code does not roll back the schema. Migrations should stay backward compatible
- Whole server: snapshot.

### Resetting the production database

Dropping `pgdata` restarts the identity sequence of `userdata`, so new accounts get ids that earlier accounts had. Access tokens only carry the user id in `sub`, so a token issued before the reset would authenticate as the new account with the same id until it expires.

Therefore, on every reset of the production database, also replace `JWT_SECRET` in `.env` (`openssl rand -hex 64`). This invalidates all existing tokens; everyone has to log in again.

---

## Known gaps / TODO

| Item                                                                            | Why it matters                                                                                                                                      |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Backups** (Hetzner backups + `pg_dump` cron, copy off-server)                 | `pgdata` is the only copy of user data. Once in place, the privacy policy has to state how long deleted data stays in backups                       |
| **Decision on Impressum**                                                       | Privacy policy is online (German only); whether an Impressum is needed is still undecided                                                           |
| **Rejected access tokens on server-rendered pages**                             | The proxy only refreshes a token close to expiry. A token the backend rejects earlier (e.g. after a `JWT_SECRET` change) stays in the cookie for up to 15 min; route handlers clear it on 401, pages do not |
| **Rate limiting on login**                                                      | Unlimited password guessing is currently possible                                                                                                   |
| **Real client IPs**                                                             | Connections forwarded by `docker-proxy` (e.g. IPv6) arrive at Caddy with the Docker gateway IP (`172.18.0.1`); needed before IP-based rate limiting |
| **Uptime monitoring**                                                           | Outages are currently noticed only by using the app                                                                                                 |
| **Image updates between deploys**                                               | Every deploy pulls current `postgres` and `caddy` images, and the `Release` workflow builds on current base images. Without a deploy, nothing is updated; `unattended-upgrades` covers the OS only |
| **Automatic deploy via GitHub Actions**                                         | Images are already built in CI (see [Images](#images)); still missing is the deploy via SSH with a forced-command deploy key                        |
