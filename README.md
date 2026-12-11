# FrontQuil.com — Editorial & Participation Platform

**Commissioning Organisation:** ASCEND International Limited  
**Architecture:**
- `frontend/` — Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- `backend/` — Python 3.14 + Django 5.2 + Django REST Framework (DRF)
- `docker-compose.yml` — PostgreSQL 16 database service

---

## 1. Local Development Setup

### Prerequisites
- Node.js `>= 20` & `npm`
- Python `>= 3.12` via [`uv`](https://docs.astral.sh/uv/)
- Docker Desktop (for PostgreSQL 16)

### Step 1: Environment & Database
```powershell
copy .env.example .env
docker compose up -d
```

### Step 2: Backend (Django + DRF)
```powershell
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py seed_dev_data   # Development only! Refuses to run when DEBUG=false
uv run python manage.py runserver 8000
```

> **Note:** For isolated unit testing without Docker/PostgreSQL, set `$env:USE_SQLITE_FOR_TESTS="true"` and run `uv run pytest -v`.

### Step 3: Frontend (Next.js TypeScript)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` for the public site and `http://localhost:3000/admin/login` for the staff workspace.

---

## 2. Verification Commands

- **Backend tests (RBAC, public data isolation, idempotency, email failure resilience, volunteer activation):**
  ```powershell
  cd backend
  $env:USE_SQLITE_FOR_TESTS="true"
  uv run pytest -v
  ```
- **Frontend lint & production build:**
  ```powershell
  cd frontend
  npm run lint
  npm run build
  ```

---

## 3. Production Deployment Notes (`FrontQuil.com`)

1. Set `DJANGO_DEBUG=false`, a strong unique `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, and `CSRF_TRUSTED_ORIGINS`.
2. Provision ASCEND-owned PostgreSQL 16 and configure `DATABASE_URL`.
3. Configure `EMAIL_BACKEND=smtp` with verified sender credentials (`EMAIL_FROM`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`).
4. Run `uv run python manage.py migrate` and `uv run python manage.py createsuperuser` (never run `seed_dev_data` in production).
5. Build and run `frontend/` (`npm run build && npm run start`) behind HTTPS so `SESSION_COOKIE_SECURE=True` and `CSRF_COOKIE_SECURE=True` are active.

---

## 4. Documentation Index
- [Implementation Plan](docs/implementation-plan.md)
- [SRS Traceability Checklist](docs/traceability-checklist.md)
- [ASCEND Decisions & Missing Assets](docs/decisions-required.md)
- [Operations, Backup/Restore & CMS Guide](docs/operations-and-cms-guide.md)
- [Acceptance Test Report](docs/acceptance-test-report.md)
