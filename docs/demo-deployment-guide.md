# Temporary Client Demo Deployment Guide (Free Tier)

Deploy **FrontQuil** in ~5 minutes for a live client demo using **Render** (Django API + PostgreSQL) and **Vercel** (Next.js frontend).

> **Important:** The `render.yaml` blueprint sets `DJANGO_DEBUG=true` and runs `seed_dev_data` specifically for a **temporary client demo** so demo articles, visuals, and `dev_admin` login work immediately. For production, set `DJANGO_DEBUG=false` and remove `seed_dev_data`.

---

## Step 1: Deploy Backend + PostgreSQL on Render (Free)
1. Go to [dashboard.render.com](https://dashboard.render.com) → **New +** → **Blueprint**.
2. Connect your GitHub repository `KaziFabihaLiya/FrontQuil-Website`.
3. Render detects `render.yaml` and provisions:
   - `frontquil-db` (PostgreSQL 16 Free)
   - `frontquil-api` (Django + Gunicorn, auto-running `migrate` and `seed_dev_data`)
4. Copy the deployed backend URL (e.g. `https://frontquil-api.onrender.com`).

*(Note: Render's free tier spins down after 15 minutes of inactivity; the first request after idle may take ~30 seconds to wake up.)*

---

## Step 2: Deploy Frontend on Vercel (Free)
1. Go to [vercel.com/new](https://vercel.com/new) and import `KaziFabihaLiya/FrontQuil-Website`.
2. Set **Root Directory** to `frontend`.
3. Add **Environment Variables**:
   - `BACKEND_ORIGIN` = `https://frontquil-api.onrender.com` *(your Render URL, no trailing slash)*
   - `NEXT_PUBLIC_SITE_URL` = `https://your-vercel-app.vercel.app`
4. Click **Deploy**.

---

## Step 3: Update CORS / CSRF on Render
1. In Render → `frontquil-api` → **Environment**:
   - Set `CORS_ALLOWED_ORIGINS` = `https://your-vercel-app.vercel.app`
   - Set `CSRF_TRUSTED_ORIGINS` = `https://your-vercel-app.vercel.app`
2. Save (triggers a quick restart).

---

## Demo Credentials for Client Walkthrough
- **Admin Login:** `https://your-vercel-app.vercel.app/admin/login`
  - Administrator: `dev_admin` / `DevPass!2026`
  - Editor: `dev_editor` / `DevPass!2026`
  - Volunteer Coordinator: `dev_volcoord` / `DevPass!2026`
