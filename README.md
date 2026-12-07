# 🔔 Paydar

*Send the invoice. Ping the client. Get paid.*

Paydar is a full-stack invoicing system with a not-so-secret superpower: it **won't let overdue invoices go quietly into the night**. Create clients, raise invoices, and let the notification engine chase payments over email, SMS, WhatsApp and in-app alerts — so you don't have to.

---

## ✨ What it does

- 🔐 **Auth & orgs** — JWT login, everything scoped to your organisation, and roles: ADMIN and FINANCE can make changes, VIEWER is read-only
- 🛡️ **MFA** — TOTP two-factor authentication with QR enrolment, backup codes, and step-up login
- 👥 **Client management** — a proper address book for the people who owe you money
- 🧾 **Invoicing** — line items, tax, discounts, statuses — full CRUD from draft to paid
- 📣 **Multi-channel nudges** — email, SMS, WhatsApp, a live in-app bell and Web Push to the client's phone, all rule-driven
- 📲 **Client device push** — clients tap "Turn on reminders" on their invoice link and get lock-screen notifications (Android, desktop, and iPhone via Add to Home Screen)
- ⏰ **Overdue detection** — a Quartz scheduler that quietly checks due dates so you don't have to
- 💳 **Payments** — Stripe hosted checkout + webhooks, or just log a payment manually
- 📊 **Reporting** — live dashboard KPIs, AR aging buckets, and a one-click CSV export
- 🔒 **Security** — rate limiting, security headers, audit log, structured logging, health probes

---

## 🧱 Tech stack

| | |
|---|---|
| **Backend** | Java 21 · Spring Boot 3 · Spring Security 6 · Spring Data JPA · Flyway · Quartz · PostgreSQL |
| **Realtime & jobs** | Spring WebSocket (STOMP) for the live notification bell · Quartz for scheduled overdue sweeps |
| **Integrations** | Twilio (SMS & WhatsApp) · SendGrid (email) · Web Push / VAPID (client devices) · Stripe (checkout + webhooks) · Google Authenticator (TOTP MFA) |
| **Frontend** | React 18 · TypeScript · Vite · MUI · Tailwind CSS · TanStack Query v5 · React Hook Form + Zod |
| **Security** | Bucket4j rate limiting · HSTS / CSP / X-Frame-Options headers · Audit log · BCrypt backup codes |
| **Monitoring** | Spring Boot Actuator · custom DB health indicator · liveness + readiness probes · structured JSON logs |
| **Infra** | Docker Compose (Postgres 16 + Redis 7) · multi-stage Dockerfiles · Nginx SPA server · GitHub Actions CI + deploy |

---

## 🚀 Running it locally

### Prerequisites

- Java 21
- Node 20.19 or newer
- Docker Desktop

### Quick start

One command starts Postgres + Redis, the API and the frontend (Ctrl+C stops the API and frontend):

```bash
./dev.sh          # from PowerShell: bash dev.sh
./dev.sh --seed   # also load the demo data below
```

Or start each piece yourself:

### 1. Clone and start the datastores

```bash
git clone https://github.com/hyperxtend/paydar.git
cd paydar
docker compose up -d
```

This gives you Postgres on `5432` and Redis on `6379`, both with local defaults (`paydar` / `paydar`).

### 2. Start the backend

```bash
cd backend
./mvnw spring-boot:run
```

Flyway migrations run automatically on boot. The API comes up at **`http://localhost:8080/api`**.

> **First run?** The app works out of the box — email, SMS, Stripe and MFA are all opt-in. Just register an account and go.

#### Demo data (optional)

Start the backend once with the `seed` profile to load two demo organisations, 8 clients, invoices in every status (with dates relative to today, so the aging buckets are populated), payments, notification rules and notification history:

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=seed
```

It skips itself if the demo data already exists. To start fresh, run `docker compose down -v && docker compose up -d`. Every account uses the password **`Paydar123!`**:

| Email | Org | Role | Notes |
|---|---|---|---|
| `admin@lumen.test` | Lumen Studio (ZAR) | ADMIN | |
| `finance@lumen.test` | Lumen Studio | FINANCE | |
| `viewer@lumen.test` | Lumen Studio | VIEWER | Read-only: no create, edit, pay or remind buttons, and the API returns 403 |
| `mfa@lumen.test` | Lumen Studio | ADMIN | MFA on. TOTP secret `JBSWY3DPEHPK3PXP`, backup codes `DEMO0001`–`DEMO0008` |
| `disabled@lumen.test` | Lumen Studio | FINANCE | Account disabled, so login should be rejected |
| `owner@northwind.test` | Northwind Traders (ZAR) | ADMIN | Second tenant, for testing data isolation |

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at **`http://localhost:5173`** and proxies `/api` to the backend — no CORS config needed in dev.

> **`/api/actuator/health` says `DOWN`?** That's the mail health check failing because no SMTP server is configured locally. Everything else works — set the `MAIL_*` variables if you want it green.

### Trying Web Push locally

Browsers treat `localhost` as a secure context, so push works in a desktop browser without HTTPS:

1. Log in as `admin@lumen.test`, open an unpaid invoice and copy its share link
2. Open the link in Chrome/Edge/Firefox and click **Turn on reminders** (allow notifications)
3. Back in the admin portal: **Notifications → Send a reminder**, pick **Push**, then **Send reminder**

Without `VAPID_*` set the backend generates a temporary key pair on each restart, so devices you subscribed before a restart stop receiving pushes — just turn reminders on again. Testing on a real phone needs HTTPS (see [Production deployment](#-production-deployment)).

---

## ⚙️ Environment variables

Copy `.env.example` to `.env` and fill in what you need. Nothing is required to get started locally — all integrations gracefully skip if unconfigured.

| Variable | Purpose | Required |
|---|---|---|
| `JWT_SECRET` | Base64 256-bit signing key — **generate a real one for any non-local env** | Dev default provided |
| `DB_URL` / `DB_USERNAME` / `DB_PASSWORD` | PostgreSQL connection | Docker Compose defaults |
| `MAIL_HOST` / `MAIL_USERNAME` / `MAIL_PASSWORD` / `MAIL_FROM` | SendGrid (or any SMTP) for email reminders | Optional |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_FROM_NUMBER` / `TWILIO_WHATSAPP_FROM` | SMS + WhatsApp delivery | Optional |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | Hosted checkout and webhook verification | Optional |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Web Push signing keys (`npx web-push generate-vapid-keys`). Unset = temporary pair per restart | Required in prod |
| `DOMAIN` | Hostname Caddy issues the HTTPS certificate for (prod compose) | Required in prod |
| `BASE_URL` | Public URL — used in Stripe redirect links | Optional |
| `APP_TIMEZONE` | Business timezone for overdue checks and the 08:00 reminders. Defaults to `Africa/Johannesburg` | Optional |
| `CORS_ORIGINS` | Allowed frontend origin(s) in non-local setups | Optional |
| `REDIS_PASSWORD` | Redis auth (prod) | Optional |

> Generate a JWT secret: `openssl rand -base64 32`

> Forward Stripe webhooks locally: `stripe listen --forward-to localhost:8080/api/v1/payments/stripe-webhook`

---

## 🛡️ MFA setup

MFA is opt-in per user. Once logged in:

1. Go to **Account → Two-Factor Authentication → Set up**
2. Scan the QR code with Google Authenticator, Authy, or 1Password
3. Enter the 6-digit code to confirm pairing
4. Save your 8 backup codes somewhere safe — they're shown once

On subsequent logins, after entering your password you'll be prompted for a TOTP code. Backup codes work as a one-time fallback.

---

## 🐳 Production deployment

### Build and run with Docker Compose

```bash
cp .env.example .env   # fill in real values
docker compose -f docker-compose.prod.yml up -d
```

This starts Postgres, Redis, the Spring Boot backend, an Nginx frontend and Caddy. Everything sits on an isolated internal network except Caddy, the only service exposed on 80/443, which gets a Let's Encrypt certificate for `$DOMAIN` automatically. HTTPS is required for push notifications.

### Cheap demo hosting (~€5/month)

A small VPS (e.g. Hetzner CX22, 2 vCPU / 4 GB) runs the whole stack comfortably.

1. **Server**: Ubuntu 24.04, then install Docker: `curl -fsSL https://get.docker.com | sh`
2. **Firewall**: allow only 22, 80 and 443 (`ufw allow OpenSSH && ufw allow 80,443/tcp && ufw enable`)
3. **Hostname**: point a domain's A record at the server, or skip buying one and use [sslip.io](https://sslip.io): `DOMAIN=203-0-113-10.sslip.io` for server IP `203.0.113.10`
4. **Config**:
   ```bash
   git clone https://github.com/hyperxtend/paydar.git /opt/paydar && cd /opt/paydar
   cp .env.example .env
   npx web-push generate-vapid-keys   # paste into VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY (or run it locally)
   openssl rand -base64 32            # → JWT_SECRET
   ```
   Fill in `DOMAIN`, `BASE_URL`/`CORS_ORIGINS` (`https://$DOMAIN`), DB/Redis passwords, and `SPRING_PROFILES_ACTIVE=seed` for demo data.
5. **Run**: `docker compose -f docker-compose.prod.yml up -d --build`

### Demo: invoice reminder → client's phone

1. Log in as `admin@lumen.test`, open an unpaid invoice and **copy its share link**
2. Open the link on the phone:
   - **Android / desktop:** tap **Turn on reminders** and allow notifications
   - **iPhone (iOS 16.4+):** Share → **Add to Home Screen**, open Paydar from the Home Screen, then tap **Turn on reminders**
3. In the admin portal go to **Notifications → Send a reminder**, pick **Push** for that invoice and hit **Send reminder** 📲
4. The phone buzzes; tapping the notification opens the invoice. The send shows up in Notification History as `SENT · 1 of 1 device`

Push reminders go to every device the client enabled on *any* of their invoice links, and also fire from notification rules that include the Push channel. Dead subscriptions are pruned automatically.

### GitHub Actions deploy pipeline

Push to `main` → CI runs → Docker images are built and pushed to GHCR → SSH deploy to your server.

Set these secrets in your GitHub repo settings:

| Secret | Value |
|---|---|
| `DEPLOY_HOST` | Your server IP or hostname |
| `DEPLOY_USER` | SSH user on the server |
| `DEPLOY_SSH_KEY` | Private key for the deploy user |

All other secrets (`STRIPE_SECRET_KEY`, `TWILIO_*`, etc.) are passed as environment variables on the server via the `.env` file.

---

## 📁 Project layout

```
backend/
  src/main/java/com/paydar/
    auth/           JWT auth, MFA verify endpoint
    mfa/            TOTP enrolment, verification, backup codes
    domain/         JPA entities — Invoice, Client, Payment, Notification, User
    invoice/        Invoice service + controller
    client/         Client service + controller
    payment/        Manual payments + Stripe integration
    notification/   Rule engine, channel senders (Email/SMS/WhatsApp/InApp/Push)
    portal/         Public invoice page API (share-token gated) + push opt-in
    reporting/      Dashboard metrics, AR aging, CSV export
    audit/          Audit log: sign-ins, MFA and every data change (ADMIN only: GET /v1/audit-logs)
    scheduler/      Quartz jobs — overdue detection + notification dispatch
    config/         Security, CORS, rate limiting, WebSocket, health, VAPID keys
  src/main/resources/
    db/migration/   Flyway V1–V12
    application.yml

frontend/
  public/           sw.js (push service worker), manifest.webmanifest, app icons
  src/
    api/            Axios clients for every backend resource
    components/     Shared components: auth forms, layout, ui/ (Select, Spinner, FormField, …)
    context/        AuthContext — who is signed in, pending MFA step
    hooks/          Sign-in mutations, live notifications (STOMP WebSocket), useOnClickOutside
    lib/            Query client, token storage, currency and date formatting, Web Push helpers
    pages/          One file per page; larger pages are folders with their own sub-components
    routes/         Public and protected routes, all lazy-loaded
    schemas/        Zod schemas for every form
    types/          TypeScript types mirroring backend DTOs
  nginx.conf        SPA fallback + /api proxy (incl. WebSockets) + security headers
  Dockerfile        Multi-stage Node → Nginx

Caddyfile                   Public HTTPS entrypoint (prod) — auto Let's Encrypt for $DOMAIN
dev.sh                      One-command local stack (datastores + API + frontend)
docker-compose.yml          Local dev (Postgres + Redis)
docker-compose.prod.yml     Production (all services + Caddy, isolated network)
.env.example                Reference for all environment variables
postman/                    API collection, kept in sync with the backend
.github/workflows/
  ci.yml                    Backend + frontend CI on every PR
  deploy.yml                Build → push GHCR → SSH deploy on merge to main
```

---

## 📜 How this thing got built

| Phase | What shipped |
|---|---|
| **1 — Foundation** | Spring Boot scaffold, JWT auth, org model, Flyway migrations, Docker Compose, GitHub Actions CI |
| **2 — Core domain** | Client + Invoice CRUD, line items, tax, status state machine, React frontend, protected routes |
| **3 — Notifications** | Quartz overdue detection, Email/SMS/WhatsApp/In-app senders, rule engine, WebSocket bell, notification history + rules UI |
| **4 — Payments** | Stripe hosted checkout + webhook auto-reconciliation, manual payment recording, balance tracking, payment history |
| **5 — Reporting** | Live dashboard KPIs, 5-bucket AR aging, CSV export, Reports page |
| **6 — Production-ready** | Bucket4j rate limiting, security headers, audit log, TOTP MFA (backend + frontend), Actuator health probes, multi-stage Dockerfiles, Nginx, deploy pipeline |
| **7 — Client push** | Web Push channel (VAPID), push opt-in on the public invoice page, PWA manifest + service worker, Caddy HTTPS entrypoint |

Want the play-by-play? `git log --oneline --reverse` tells the same story with receipts.

---

*Built phase by phase, commit by commit — auth first, money last (on purpose).*
