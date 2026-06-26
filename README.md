# SmartCart Pro

Production-ready e-commerce platform inspired by Amazon, Flipkart, and Myntra.

## Tech Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 19, Vite, React Router, Axios |
| Backend  | Python Flask, JWT, bcrypt, Gunicorn |
| Database | MySQL 8                             |
| Web host | Vercel                              |
| API host | Render                              |
| Mobile   | Capacitor 7 (Android APK)           |

## Project Structure

```
SmartCart-Pro/
├── frontend/     # React + Vite web application
├── backend/      # Flask REST API
├── mobile/       # Capacitor Android wrapper
├── docs/         # API, database, deployment docs
├── render.yaml   # Render blueprint (backend)
└── docker-compose.yml
```

## Prerequisites

- Node.js 18+
- Python 3.11+
- Docker Desktop (for local MySQL)
- Git
- Android Studio (optional — for APK builds)

---

## Local Setup

### 1. Clone and enter the project

```bash
git clone <repository-url>
cd SmartCart-Pro
```

### 2. Start MySQL (Docker)

```bash
docker compose up -d
```

### 3. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env        # Windows
# cp .env.example .env        # macOS/Linux

flask db upgrade
python -m seed.seed_data
python -m seed.seed_admin
python run.py
```

Backend: `http://localhost:5000`  
Health: `http://localhost:5000/api/v1/health`

### 4. Frontend

```bash
cd frontend
npm install
copy .env.example .env        # Windows
npm run dev
```

Frontend: `http://localhost:5173`

### 5. Default admin login

After running `python -m seed.seed_admin`:

| Field    | Value                 |
| -------- | --------------------- |
| Email    | `admin@smartcart.pro` |
| Password | `Admin@1234`          |

Change credentials in production via `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars.

---

## Environment Variables

See [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md)

Templates:

- `backend/.env.example` — local backend
- `backend/.env.production.example` — Render production
- `frontend/.env.example` — local frontend
- `frontend/.env.production.example` — Vercel production

**Never commit real secrets.**

---

## Production Deployment

**Live launch runbook:** [docs/LIVE_LAUNCH.md](docs/LIVE_LAUNCH.md)

| Service  | Platform | Docs |
| -------- | -------- | ---- |
| Backend  | Render   | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| Frontend | Vercel   | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| Database | Cloud MySQL | [docs/MYSQL_CLOUD.md](docs/MYSQL_CLOUD.md) |
| Android  | Capacitor | [docs/ANDROID.md](docs/ANDROID.md) |

### Render (backend) — quick start

- Root directory: `backend`
- Build: `pip install -r requirements.txt`
- Start: `gunicorn wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 120`
- Health check: `/api/v1/health`
- Set env vars from `backend/.env.production.example`
- Shell: `flask db upgrade && python -m seed.seed_data && python -m seed.seed_admin`

### Vercel (frontend) — quick start

- Root directory: `frontend`
- Build: `npm run build` → output `dist`
- Env: `VITE_API_BASE_URL=https://your-api.onrender.com/api/v1`
- SPA routing: `frontend/vercel.json`

### Android APK — quick start

```bash
# Set VITE_API_BASE_URL in frontend/.env to production API
cd mobile
npm install
npx cap add android    # first time
npm run build:android
npm run open:android
```

See [mobile/README.md](mobile/README.md)

---

## Development Phases

| Phase | Scope                                      | Status   |
| ----- | ------------------------------------------ | -------- |
| 0     | Foundation, folder structure, design system | Complete |
| 1     | Authentication (JWT)                       | Complete |
| 2     | Product catalog & home page                | Complete |
| 3     | Search & filters                           | Complete |
| 4     | Cart, wishlist, checkout, orders           | Complete |
| 5     | Reviews, invoice, order polish             | Complete |
| 6     | Help center, contact, FAQ, policies        | Complete |
| 7     | Admin panel                                | Complete |
| 8     | Razorpay / live payments                   | Skipped  |
| 9     | Recommendations, smart search, assistant   | Complete |
| 10    | Deployment, production, Android APK        | Complete |

Payments: **COD + UPI placeholder only** — no live payment gateway.

---

## Testing

```bash
# Backend (64 tests)
cd backend
pytest tests/ -v

# Frontend build
cd frontend
npm run build
```

---

## API Documentation

See [docs/API.md](docs/API.md)

## Database Schema

See [docs/DATABASE.md](docs/DATABASE.md)

## License

Proprietary — SmartCart Pro
