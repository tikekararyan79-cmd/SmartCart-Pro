# SmartCart Pro Deployment Guide

Production deployment uses **Render** (backend) and **Vercel** (frontend) with a cloud MySQL database.

**→ For step-by-step live launch, start here: [LIVE_LAUNCH.md](LIVE_LAUNCH.md)**

## Architecture

| Service | Platform | Purpose |
|---------|----------|---------|
| Frontend | Vercel | React SPA |
| Backend API | Render | Flask REST API |
| Database | Cloud MySQL | Persistent data |
| Android APK | Capacitor (local build) | Mobile wrapper |

Payments remain **COD + UPI placeholder only** — no Razorpay or live gateway.

---

## 1. Cloud MySQL

See [MYSQL_CLOUD.md](MYSQL_CLOUD.md) for provider setup.

Create a database named `smartcart_pro` (or update `DATABASE_URL` accordingly).

---

## 2. Backend — Render

### Option A: Blueprint (`render.yaml`)

1. Push repo to GitHub
2. Render Dashboard → **New → Blueprint** → connect repo
3. Set secret env vars when prompted:
   - `DATABASE_URL`
   - `CORS_ORIGINS` (your Vercel URL + `https://localhost`)
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD`

### Option B: Manual Web Service

| Setting | Value |
|---------|-------|
| Root Directory | `backend` |
| Runtime | Python 3.11 |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `gunicorn wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 120` |
| Health Check Path | `/api/v1/health` |

### Required environment variables

Copy from [backend/.env.production.example](../backend/.env.production.example). See [ENVIRONMENT.md](ENVIRONMENT.md).

Minimum:

```
FLASK_CONFIG=production
SECRET_KEY=<strong-random>
JWT_SECRET_KEY=<strong-random>
DATABASE_URL=mysql+pymysql://...
CORS_ORIGINS=https://your-app.vercel.app,https://localhost
DEV_RESET_TOKEN_DISPLAY=false
ADMIN_EMAIL=admin@smartcart.pro
ADMIN_PASSWORD=<strong-password>
```

Generate secrets:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### Database migration & seed (Render Shell)

After first deploy, open **Render Shell** for the web service:

```bash
cd backend   # if needed
export FLASK_APP=run.py
export FLASK_CONFIG=production
flask db upgrade
python -m seed.seed_data
python -m seed.seed_admin
```

- `seed_data` — catalog (idempotent; skips if products exist)
- `seed_admin` — admin user from `ADMIN_*` env vars

### Health check

```
GET https://your-api.onrender.com/api/v1/health
```

Expected:

```json
{ "success": true, "message": "SmartCart Pro API is running", "data": { "status": "healthy" } }
```

### Uploads note

Admin file uploads are stored on the local filesystem (`uploads/`). On Render’s ephemeral disk, uploads may be **lost on redeploy**. Seeded products use external image URLs. For persistent uploads, add external storage in a future phase.

---

## 3. Frontend — Vercel

1. Import GitHub repo → set **Root Directory** to `frontend`
2. Framework: Vite
3. Build: `npm run build`
4. Output: `dist`
5. Environment variables:

| Variable | Example |
|----------|---------|
| `VITE_API_BASE_URL` | `https://your-api.onrender.com/api/v1` |
| `VITE_APP_NAME` | `SmartCart Pro` |

6. Deploy

`frontend/vercel.json` rewrites all routes to `index.html` for SPA routing.

### Update backend CORS

After Vercel deploy, set Render `CORS_ORIGINS` to your exact Vercel URL:

```
https://smartcart-pro.vercel.app,https://localhost
```

Redeploy backend if CORS was set before Vercel URL was known.

---

## 4. Android APK

See [ANDROID.md](ANDROID.md) and [mobile/README.md](../mobile/README.md).

Summary:

```bash
# Set VITE_API_BASE_URL in frontend/.env to production API
cd mobile
npm install
npx cap add android    # first time only
npm run build:android
npm run open:android   # Build APK in Android Studio
```

---

## 5. Local production-like test

```bash
# Backend
cd backend
set FLASK_CONFIG=production
set SECRET_KEY=test-prod-secret-key-not-for-real-use-32b
set JWT_SECRET_KEY=test-prod-jwt-secret-key-not-real-32b
set DATABASE_URL=mysql+pymysql://smartcart:smartcart123@localhost:3306/smartcart_pro
gunicorn wsgi:application --bind 0.0.0.0:5000

# Frontend
cd frontend
set VITE_API_BASE_URL=http://localhost:5000/api/v1
npm run build
npm run preview
```

---

## 6. Final deployment checklist

### Automated

- [ ] `cd backend && pytest tests/ -v` → 64 passed
- [ ] `cd frontend && npm run build` → success

### Render

- [ ] Health check returns 200
- [ ] Migrations applied (`flask db upgrade`)
- [ ] Catalog seeded (`python -m seed.seed_data`)
- [ ] Admin seeded (`python -m seed.seed_admin`)

### Vercel

- [ ] Home page loads
- [ ] Deep link refresh works (`/products/...`, `/admin`, `/search`)
- [ ] API calls hit Render URL

### Features (smoke test)

- [ ] Auth: register, login, profile
- [ ] Products, search, recommendations with reasons
- [ ] Smart Assistant widget
- [ ] Cart, checkout (COD/UPI placeholder)
- [ ] Orders, invoice
- [ ] Help, contact, FAQ
- [ ] Admin panel

### Android (optional)

- [ ] APK installs and connects to production API
- [ ] Login and browse work on device

---

## Docker (local development only)

```bash
docker compose up -d
```

MySQL at `localhost:3306` — credentials in `docker-compose.yml` (dev only, never use in production).
