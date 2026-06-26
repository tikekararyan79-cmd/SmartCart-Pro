# SmartCart Pro

Production-ready e-commerce platform inspired by Amazon, Flipkart, and Myntra.

## Tech Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 19, Vite, React Router, Axios |
| Backend  | Python Flask, JWT, bcrypt           |
| Database | MySQL 8                             |
| Mobile   | Capacitor (Android)                 |

## Project Structure

```
SmartCart-Pro/
├── frontend/     # React + Vite web application
├── backend/      # Flask REST API
├── mobile/       # Capacitor Android wrapper
├── docs/         # API, database, deployment docs
└── docker-compose.yml
```

## Prerequisites

- Node.js 18+
- Python 3.11+
- Docker Desktop (for local MySQL)
- Git

## Quick Start

### 1. Clone and enter the project

```bash
git clone <repository-url>
cd SmartCart-Pro
```

### 2. Start MySQL (Docker)

```bash
docker compose up -d
```

### 3. Backend setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env
python run.py
```

Backend runs at `http://localhost:5000`

### 4. Frontend setup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`

## Environment Variables

See `.env.example` in `frontend/` and `backend/` directories.

## Development Phases

| Phase | Scope                                      | Status      |
| ----- | ------------------------------------------ | ----------- |
| 0     | Foundation, folder structure, design system | In progress |
| 1     | Authentication (JWT)                       | Planned     |
| 2     | Product catalog & home page                | Planned     |
| 3     | Search & filters                           | Planned     |
| 4     | Cart & checkout                            | Planned     |
| 5     | Orders & wishlist                          | Planned     |
| 6     | Account & polish                           | Planned     |
| 7     | Capacitor Android                          | Planned     |
| 8     | Admin panel                                | Planned     |
| 9     | Production deployment                      | Planned     |

## API Documentation

See [docs/API.md](docs/API.md)

## Database Schema

See [docs/DATABASE.md](docs/DATABASE.md)

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

## License

Proprietary — SmartCart Pro
