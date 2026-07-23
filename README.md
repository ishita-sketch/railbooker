# RailBooker — Train Booking Platform

A full-stack train ticket booking system (Spring Boot + React/TypeScript + PostgreSQL + Redis)
built around the specific failure modes that make IRCTC painful to use: crashes under load, slow
search, unreliable live tracking, silent payment failures, and outages with no graceful fallback.

## How this addresses those problems

| Problem | What's implemented |
|---|---|
| Crashes under load | HikariCP connection pooling, Redis-backed response caching for search, Redis-backed distributed rate limiting, stateless JWT auth (horizontally scalable, no sticky sessions) |
| Slow performance | Indexed queries on every hot path (route search, PNR lookup, booking lookups), paginated search/list endpoints, cached station/train search |
| Unreliable tracking | STOMP/WebSocket push updates per train+date topic, with REST fallback for clients that haven't opened a socket yet |
| Payment failures | Idempotency keys on order creation and booking creation, Razorpay signature verification, a webhook as the source of truth (so a lost client callback can't strand a paid booking), `spring-retry` around Razorpay calls |
| Outages / no graceful degradation | Spring Boot Actuator health/liveness/readiness probes, rate limiter fails open if Redis is down, booking-expiry scheduler reclaims abandoned seat holds |

**Being upfront about scope:** this is a complete, runnable reference implementation, not a
literally load-tested-to-10,000-users deployment. The architectural patterns above (caching,
pooling, idempotency, indexing) are what you'd scale *with* — actually handling 10K concurrent
users also requires running multiple backend replicas behind a load balancer, tuning Postgres/Redis
instance sizes, and load-testing your specific infra, none of which a single docker-compose file
can guarantee on its own. Horizontal scaling works out of the box here because the backend is
stateless (JWT auth, Redis-shared caches/locks/rate-limits) — just run more `backend` replicas
behind a load balancer.

## Stack

- **Backend:** Spring Boot 3.3 (Java 17), Spring Security + JWT, Spring Data JPA, Flyway, Redis, WebSocket (STOMP), Razorpay SDK
- **Database:** PostgreSQL 16
- **Cache/Locks/Queues:** Redis 7
- **Frontend:** React 18 + TypeScript, Vite, Tailwind CSS, React Router, STOMP over SockJS
- **Payments:** Razorpay Checkout + Orders API
- **Infra:** Docker Compose (Postgres, Redis, Spring Boot backend, Nginx-served frontend)

## Project layout

```
train-booking-app/
├── backend/          Spring Boot API (Java 17, Maven)
├── frontend/          React + TypeScript + Tailwind SPA
├── nginx/             Nginx config used by the frontend container (reverse proxy + static files)
├── docker-compose.yml
└── .env.example       Copy to .env and fill in secrets before running
```

## Quick start (Docker — recommended)

**Prerequisites:** Docker and Docker Compose installed.

1. Copy the environment template and fill in real values:
   ```bash
   cp .env.example .env
   ```
   At minimum, set `JWT_SECRET` (generate with `openssl rand -base64 48`) and `DB_PASSWORD`.
   For real payments, add your Razorpay test/live keys from
   https://dashboard.razorpay.com/app/keys — the app runs fine without them for browsing/search,
   but checkout will fail until they're set.

2. Build and start everything:
   ```bash
   docker compose up --build
   ```

3. Wait for all services to report healthy (`docker compose ps`), then open:
   - Frontend: http://localhost:8081
   - Backend API: http://localhost:8080/api
   - Swagger UI: http://localhost:8080/swagger-ui.html
   - Health check: http://localhost:8080/actuator/health

4. Database migrations (schema + seed stations/trains/admin user) run automatically via Flyway on
   backend startup. A seeded admin account is available:
   - Email: `admin@irctc-clone.com`
   - Password: `Admin@123`

   **Change this password immediately in any non-local environment.**

5. To stop everything: `docker compose down` (add `-v` to also wipe the Postgres/Redis volumes).

## Running locally without Docker

### Backend

Requires Java 17, Maven, a running PostgreSQL 16 instance, and a running Redis 7 instance.

```bash
cd backend
export DB_URL=jdbc:postgresql://localhost:5432/irctc_db
export DB_USERNAME=irctc_user
export DB_PASSWORD=irctc_pass
export JWT_SECRET=$(openssl rand -base64 48)
export RAZORPAY_KEY_ID=rzp_test_xxx
export RAZORPAY_KEY_SECRET=xxx
export RAZORPAY_WEBHOOK_SECRET=xxx
mvn spring-boot:run
```

Run tests: `mvn test`

### Frontend

Requires Node.js 20+.

```bash
cd frontend
cp .env.example .env   # defaults proxy /api and /ws to http://localhost:8080 in dev
npm install
npm run dev
```

Run tests: `npm test`

Open http://localhost:5173.

## Configuring Razorpay

1. Create a Razorpay account and grab your **Key ID** and **Key Secret** from the
   [API Keys dashboard](https://dashboard.razorpay.com/app/keys).
2. Set up a webhook pointing at `https://<your-backend-domain>/api/payments/webhook`, subscribed
   to `payment.captured` and `payment.failed`, and copy the webhook secret it generates.
3. Put all three values in `.env` (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`,
   `RAZORPAY_WEBHOOK_SECRET`). The backend refuses to treat placeholder credentials as production
   values — it logs a warning on startup if they look unset.

The webhook is the system of record for payment confirmation; the client-side "verify" callback is
a fast-path UX nicety, not something the booking's correctness depends on.

## Security notes

- No secrets are hardcoded anywhere in the codebase — everything sensitive is read from environment
  variables (see `.env.example`), with obviously-fake placeholder defaults in `application.yml` so
  the app fails safely/loudly rather than silently using a real-looking secret.
- Passwords are hashed with BCrypt (strength 10).
- JWT access tokens are short-lived (1h default); refresh tokens (7d default) are used to mint new
  access tokens without re-authenticating.
- All admin endpoints require `ROLE_ADMIN`; enforced via both URL-level and method-level Spring
  Security rules.
- CORS is locked down to `CORS_ALLOWED_ORIGINS` — update this for your real frontend domain(s) in
  production.
- Input validation via Jakarta Bean Validation on every request DTO (email format, password
  strength, Indian mobile number format, passenger count limits, etc.), with a global exception
  handler that returns structured error responses instead of leaking stack traces.

## Deploying to production

1. **Don't reuse the seeded admin password or the Postgres/Redis defaults.** Rotate everything in
   `.env` before deploying anywhere reachable from the internet.
2. **Put this behind HTTPS.** Terminate TLS at a load balancer or reverse proxy in front of the
   `frontend` (Nginx) container; Razorpay also requires HTTPS for webhooks in production mode.
3. **Scale the backend horizontally.** It's stateless — run multiple `backend` replicas behind a
   load balancer (e.g. an additional Nginx/ALB tier, or a Kubernetes Deployment) and point them all
   at the same Postgres and Redis. Redis-backed seat locks, rate limiting, and caching all work
   correctly across replicas.
4. **Size Postgres and Redis for your actual load.** The `docker-compose.yml` here runs single
   instances suitable for development/demo; production should use managed/clustered Postgres
   (e.g. with a read replica for search-heavy traffic) and a Redis instance with persistence and
   monitoring.
5. **Wire up monitoring.** `/actuator/health`, `/actuator/metrics`, and `/actuator/prometheus` are
   exposed — point Prometheus/Grafana (or your APM of choice) at them.
6. **Back up the database** on a schedule appropriate for your data-loss tolerance; bookings and
   payments are the two tables you cannot afford to lose.

## Database schema

Managed by Flyway migrations in `backend/src/main/resources/db/migration`:

- `V1__init_schema.sql` — tables: `users`, `stations`, `trains`, `train_routes`, `coaches`,
  `seats`, `train_schedules`, `bookings`, `passengers`, `payments`, `tatkal_queue_entries` — with
  indexes on every foreign key and every field used in a hot-path query (PNR lookup, route search,
  booking-by-user, idempotency keys, etc.)
- `V2__seed_data.sql` — 10 major Indian stations, 5 sample trains with realistic routes/schedules,
  full coach/seat inventory per train, and the seeded admin account.

To add new migrations, add `V3__description.sql` (and so on) to that directory — Flyway applies
them automatically and in order on the next backend startup.

## API overview

All endpoints are under `/api`. Full interactive documentation (request/response schemas) is
available at `/swagger-ui.html` once the backend is running.

- `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/refresh`
- `GET /api/stations/search?query=`
- `GET /api/trains/search?source=&destination=&date=&page=&size=`
- `GET /api/trains/{trainId}/seat-map?coachType=&date=`
- `GET /api/trains/{trainId}/status?date=` (live status; also streamed over `/ws` STOMP topic `/topic/trains/{trainId}/{date}`)
- `POST /api/bookings`, `GET /api/bookings/pnr/{pnr}`, `GET /api/bookings/my`, `POST /api/bookings/{id}/cancel`
- `POST /api/tatkal`, `GET /api/tatkal/{queueEntryId}`
- `POST /api/payments/order`, `POST /api/payments/verify`, `POST /api/payments/webhook`
- `GET /api/admin/dashboard`, `POST /api/admin/trains`, `GET /api/admin/trains`,
  `PATCH /api/admin/trains/{id}/active`, `POST /api/admin/trains/{id}/status`, `GET /api/admin/bookings`
  (all require `ROLE_ADMIN`)

## Known limitations / what a real deployment would add next

- Live tracking position data is simulated (`LiveStatusSimulator`) since there's no real GPS/NTES
  feed wired in — swap that scheduler for a consumer of your actual telemetry source and everything
  downstream (WebSocket push, REST status, UI) keeps working unchanged.
- Email/SMS notifications (booking confirmation, cancellation, Tatkal result) are not implemented —
  the data model and service layer have clear extension points (`BookingService`, `TatkalService`)
  to add an async notification dispatch.
- No CI/CD pipeline config is included; add one (GitHub Actions, GitLab CI, etc.) that runs
  `mvn test` and `npm test` on every PR and builds/pushes the Docker images on merge to main.
