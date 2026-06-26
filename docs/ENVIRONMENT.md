# Environment Variables

Complete reference for SmartCart Pro. **Never commit real `.env` files.**

Templates:

- Local backend: [backend/.env.example](../backend/.env.example)
- Production backend: [backend/.env.production.example](../backend/.env.production.example)
- Local frontend: [frontend/.env.example](../frontend/.env.example)
- Production frontend: [frontend/.env.production.example](../frontend/.env.production.example)
- Mobile notes: [mobile/.env.example](../mobile/.env.example)

---

## Backend (Render)

| Variable | Required | Description |
|----------|----------|-------------|
| `FLASK_APP` | Yes | `run.py` |
| `FLASK_CONFIG` | Yes (prod) | `production` on Render |
| `FLASK_ENV` | Optional | Alias for `FLASK_CONFIG` |
| `SECRET_KEY` | Yes (prod) | Flask session signing — strong random |
| `JWT_SECRET_KEY` | Yes (prod) | JWT signing — different from `SECRET_KEY` |
| `DATABASE_URL` | Yes (prod) | MySQL connection string |
| `CORS_ORIGINS` | Yes (prod) | Comma-separated allowed origins |
| `JWT_ACCESS_TOKEN_EXPIRES` | No | Seconds (default `900`) |
| `JWT_REFRESH_TOKEN_EXPIRES` | No | Seconds (default `604800`) |
| `UPLOAD_FOLDER` | No | Default `uploads` |
| `MAX_CONTENT_LENGTH` | No | Max upload bytes (default 5MB) |
| `ALLOWED_EXTENSIONS` | No | `jpg,jpeg,png,webp,gif` |
| `DEV_RESET_TOKEN_DISPLAY` | Yes (prod) | **`false`** in production |
| `PAYMENT_COD_ENABLED` | No | Default `true` |
| `PAYMENT_UPI_ENABLED` | No | Default `true` |
| `ADMIN_EMAIL` | Seed | Admin user email |
| `ADMIN_PASSWORD` | Seed | Admin user password |
| `ADMIN_NAME` | Seed | Admin display name |

### Production CORS example

```
CORS_ORIGINS=https://smartcart-pro.vercel.app,https://localhost
```

- Vercel URL — web frontend
- `https://localhost` — Capacitor Android WebView

---

## Frontend (Vercel)

Set in Vercel **Environment Variables** (baked in at build time).

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE_URL` | Yes | Backend API base, e.g. `https://api.example.com/api/v1` |
| `VITE_APP_NAME` | No | Display name (default SmartCart Pro) |

Changing `VITE_API_BASE_URL` requires a **new Vercel deploy**.

---

## Android (Capacitor)

Capacitor uses the Vite build from `frontend/dist`. Set `VITE_API_BASE_URL` in `frontend/.env` **before** `npm run build`.

Use the **HTTPS production API URL**, not `localhost`.

---

## Generate secrets

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Run twice — once for `SECRET_KEY`, once for `JWT_SECRET_KEY`.

---

## Local development defaults

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| API base | http://localhost:5000/api/v1 |
| MySQL | localhost:3306 (Docker) |
