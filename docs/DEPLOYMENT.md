# SmartCart Pro Deployment Guide

## Architecture

| Service | Platform | URL Pattern |
|---------|----------|-------------|
| Frontend | Vercel | `https://smartcart-pro.vercel.app` |
| Backend | Railway / Render | `https://api.smartcart-pro.com` |
| Database | PlanetScale / AWS RDS | Cloud MySQL |
| Images | Cloudinary / S3 | CDN URLs |

## Frontend (Vercel)

1. Connect GitHub repository to Vercel
2. Set root directory to `frontend`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Environment variables:
   - `VITE_API_BASE_URL=https://your-api.railway.app/api/v1`
   - `VITE_APP_NAME=SmartCart Pro`

## Backend (Railway / Render)

1. Connect repository, set root to `backend`
2. Start command: `gunicorn wsgi:application`
3. Add `gunicorn` to requirements.txt for production
4. Environment variables (from `.env.example`)
5. Set `FLASK_ENV=production`
6. Use cloud MySQL `DATABASE_URL`

## Database (Cloud MySQL)

1. Create MySQL 8 instance
2. Set connection string in backend `DATABASE_URL`
3. Run migrations on deploy:
   ```bash
   flask db upgrade
   python -m seed.seed_data
   ```

## Docker (Local Development)

```bash
docker compose up -d
```

MySQL available at `localhost:3306`

## Mobile (Capacitor — Phase 7)

```bash
cd mobile
npm install
npx cap add android
npm run build:android
```

## CI/CD (Future)

GitHub Actions for:
- Lint frontend
- Run backend tests
- Deploy on merge to main
