# SmartCart Pro — Live Launch Runbook

Step-by-step guide to deploy SmartCart Pro to production.

| Service | Platform |
|---------|----------|
| Backend API | Render |
| Frontend | Vercel |
| Database | External cloud MySQL 8 |

Payments: **COD + UPI placeholder only** — no Razorpay or live gateway.

---

## Before you start

### Prerequisites

- [ ] GitHub repo pushed and up to date (`SmartCart-Pro`)
- [ ] Render account
- [ ] Vercel account
- [ ] External MySQL 8 provider account (Aiven, DigitalOcean, AWS RDS, etc.)

### Generate secrets (run twice)

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Use one output for `SECRET_KEY` and a **different** output for `JWT_SECRET_KEY`.

### Local verification (optional but recommended)

```bash
cd backend && pytest tests/ -q    # expect 64 passed
cd ../frontend && npm run build  # expect success
```

---

## Deployment order

```
1. Cloud MySQL  →  2. Render API  →  3. Migrate & seed  →  4. Vercel  →  5. Update CORS  →  6. Smoke test
```

Do **not** skip migrate/seed after Render deploy — the API will start but the app will be empty.

---

## Step 1 — Cloud MySQL

See [MYSQL_CLOUD.md](MYSQL_CLOUD.md) for full detail.

### 1.1 Create MySQL 8 instance

1. Create a MySQL **8.x** instance with your provider
2. Create database: **`smartcart_pro`**
3. Create a dedicated user with full privileges on that database
4. Note: **host**, **port**, **username**, **password**
5. Configure firewall / trusted sources so **Render can connect** (often allow all IPs `0.0.0.0/0` or provider-specific Render guidance)

### 1.2 Build `DATABASE_URL`

```
mysql+pymysql://USERNAME:PASSWORD@HOST:PORT/smartcart_pro
```

- Replace `PORT` if not `3306` (DigitalOcean often uses `25060`)
- URL-encode special characters in password (`@` → `%40`, `#` → `%23`)

**Example (DigitalOcean):**

```
mysql+pymysql://doadmin:MyStr0ngP%40ss@db-mysql-nyc3-12345.db.ondigitalocean.com:25060/smartcart_pro
```

### 1.3 SSL (only if connection fails)

If Render logs show SSL errors, append provider-specific query params to `DATABASE_URL`. See [MYSQL_CLOUD.md](MYSQL_CLOUD.md).

---

## Step 2 — Render (backend)

### 2.1 Create web service

**Option A — Blueprint (recommended)**

1. [Render Dashboard](https://dashboard.render.com) → **New → Blueprint**
2. Connect repository: `SmartCart-Pro`
3. Apply `render.yaml` from repo root
4. When prompted, set secret/synced variables (Step 2.2)

**Option B — Manual**

| Setting | Value |
|---------|-------|
| Root Directory | `backend` |
| Runtime | Python 3 |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `gunicorn wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 120` |
| Health Check Path | `/api/v1/health` |

### 2.2 Environment variables (Render Dashboard)

| Variable | Value |
|----------|-------|
| `FLASK_APP` | `run.py` |
| `FLASK_CONFIG` | `production` |
| `FLASK_ENV` | `production` |
| `SECRET_KEY` | strong random (see above) |
| `JWT_SECRET_KEY` | strong random (different from SECRET_KEY) |
| `DATABASE_URL` | your cloud MySQL URL from Step 1 |
| `CORS_ORIGINS` | `https://placeholder.vercel.app,https://localhost` *(update in Step 5)* |
| `DEV_RESET_TOKEN_DISPLAY` | `false` |
| `ADMIN_EMAIL` | e.g. `admin@yourdomain.com` |
| `ADMIN_PASSWORD` | strong password (not default) |
| `ADMIN_NAME` | `SmartCart Admin` |

**Never commit these values to git.**

### 2.3 Deploy and verify health

1. Wait for first deploy to finish
2. Open:

   ```
   https://<your-service-name>.onrender.com/api/v1/health
   ```

3. Expected response:

   ```json
   {
     "success": true,
     "message": "SmartCart Pro API is running",
     "data": { "status": "healthy", "app": "SmartCart Pro" }
   }
   ```

> **Note:** Render free tier services spin down after inactivity. First request after idle may take 30–60 seconds.

---

## Step 3 — Migrate and seed (Render Shell)

Open **Shell** for your Render web service (working directory is already `backend`).

```bash
export FLASK_APP=run.py
export FLASK_CONFIG=production
flask db upgrade
python -m seed.seed_data
python -m seed.seed_admin
```

### Verify bootstrap

```bash
# From your machine (replace URL)
curl https://<your-service>.onrender.com/api/v1/health
curl https://<your-service>.onrender.com/api/v1/products
```

- Products endpoint should return seeded catalog
- Admin user exists with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from Step 2.2

---

## Step 4 — Vercel (frontend)

### 4.1 Import project

1. [Vercel Dashboard](https://vercel.com) → **Add New → Project**
2. Import `SmartCart-Pro` from GitHub
3. Set **Root Directory** to **`frontend`**

### 4.2 Build settings

| Setting | Value |
|---------|-------|
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

SPA routing is handled by `frontend/vercel.json`.

### 4.3 Environment variables

Set for **Production** (and Preview if desired):

| Variable | Value |
|----------|-------|
| `VITE_API_BASE_URL` | `https://<your-render-service>.onrender.com/api/v1` |
| `VITE_APP_NAME` | `SmartCart Pro` |

> `VITE_*` values are baked in at build time. Changing them requires a **redeploy**.

### 4.4 Deploy

1. Deploy and note your production URL, e.g. `https://smartcart-pro.vercel.app`
2. Confirm home page loads (may show errors until Step 5 CORS is fixed)

---

## Step 5 — Update Render CORS

In Render Dashboard, set `CORS_ORIGINS` to your **exact** Vercel URL plus Capacitor origin:

```
https://<your-vercel-project>.vercel.app,https://localhost
```

- No trailing slashes
- Comma-separated, no spaces (or spaces are trimmed by app)

**Redeploy or restart** the Render service after saving.

### Verify CORS

1. Open Vercel site in browser
2. Open DevTools → Network
3. Confirm API requests go to Render URL and return **200** (not CORS blocked)

---

## Step 6 — Final live smoke test

Use the checklist below. Test on the **live Vercel URL** against the **live Render API**.

---

## Environment variable quick reference

| Where | Variable | Purpose |
|-------|----------|---------|
| Render | `DATABASE_URL` | Cloud MySQL connection |
| Render | `SECRET_KEY`, `JWT_SECRET_KEY` | App security |
| Render | `CORS_ORIGINS` | Vercel + Capacitor origins |
| Render | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin seed |
| Vercel | `VITE_API_BASE_URL` | Backend API base URL |

Full reference: [ENVIRONMENT.md](ENVIRONMENT.md)

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Render deploy crash on start | Missing/weak secrets or `DATABASE_URL` | Check Render logs; verify env vars |
| Health 200 but empty site | Seed not run | Run Step 3 Shell commands |
| Browser CORS error | Wrong `CORS_ORIGINS` | Match exact Vercel URL; redeploy Render |
| API calls go to localhost | Wrong/missing `VITE_API_BASE_URL` | Fix Vercel env; redeploy frontend |
| MySQL connection error | Firewall, wrong URL, SSL | See [MYSQL_CLOUD.md](MYSQL_CLOUD.md) |
| 404 on route refresh (Vercel) | Missing SPA rewrite | Confirm `frontend/vercel.json` in repo |
| Slow first API request | Render free tier cold start | Wait or upgrade plan |
| Admin upload images lost | Ephemeral Render disk | Expected; seeded products use external URLs |

---

## Post-launch notes

- **Backups:** Enable provider snapshots; see [MYSQL_CLOUD.md](MYSQL_CLOUD.md)
- **Android APK:** After live URLs are stable, rebuild Capacitor with production `VITE_API_BASE_URL` — [ANDROID.md](ANDROID.md)
- **Uploads:** Admin file uploads on Render local disk may not survive redeploys

---

## Related docs

- [DEPLOYMENT.md](DEPLOYMENT.md) — architecture overview
- [MYSQL_CLOUD.md](MYSQL_CLOUD.md) — database setup
- [ENVIRONMENT.md](ENVIRONMENT.md) — all env vars
- [ANDROID.md](ANDROID.md) — optional mobile build
