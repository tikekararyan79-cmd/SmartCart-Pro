# Cloud MySQL Setup

SmartCart Pro uses **MySQL 8** with SQLAlchemy + PyMySQL.

## Supported providers

- Render MySQL (or external MySQL on Render)
- PlanetScale (MySQL-compatible)
- AWS RDS MySQL
- DigitalOcean Managed MySQL
- Any MySQL 8 host reachable from Render

---

## Create the database

1. Create a MySQL 8 instance
2. Create database: `smartcart_pro`
3. Create a dedicated user with full privileges on that database
4. Note host, port, username, password

---

## DATABASE_URL format

Standard PyMySQL URL:

```
mysql+pymysql://USERNAME:PASSWORD@HOST:3306/smartcart_pro
```

**Special characters in password:** URL-encode them (e.g. `@` → `%40`).

### Examples

```bash
# Render external MySQL
mysql+pymysql://smartcart_user:SecretPass123@dpg-xxxxx-a.oregon-postgres.render.com:3306/smartcart_pro

# AWS RDS
mysql+pymysql://admin:MyPass@smartcart.xxxxx.ap-south-1.rds.amazonaws.com:3306/smartcart_pro
```

Set this as `DATABASE_URL` in Render environment variables.

---

## SSL connections

Some providers require SSL. Options:

1. Provider-specific connection string parameters
2. Append query params if supported by your host:

```
mysql+pymysql://USER:PASS@HOST:3306/smartcart_pro?ssl=true
```

Consult your provider’s docs for exact SSL parameters.

---

## Migrations

From Render Shell (or any machine with network access to the DB):

```bash
export FLASK_APP=run.py
export FLASK_CONFIG=production
export DATABASE_URL="mysql+pymysql://..."
flask db upgrade
```

Current migration head: **`007_smart_features`**

Migration chain:

```
001 → … → 006_admin_fields → 007_smart_features
```

---

## Seed data

```bash
# Catalog (categories, brands, products, coupons) — idempotent
python -m seed.seed_data

# Admin user — uses ADMIN_EMAIL, ADMIN_PASSWORD env vars
python -m seed.seed_admin
```

Default admin (if using `.env.example` values locally):

- Email: `admin@smartcart.pro`
- Password: `Admin@1234`

**Change `ADMIN_PASSWORD` in production before running `seed_admin`.**

---

## Backup

### mysqldump

```bash
mysqldump -h HOST -u USER -p smartcart_pro > smartcart_pro_backup.sql
```

### Restore

```bash
mysql -h HOST -u USER -p smartcart_pro < smartcart_pro_backup.sql
```

### Provider snapshots

Use your cloud provider’s automated backup/snapshot feature for production.

---

## Local MySQL (development)

```bash
docker compose up -d
```

| Setting | Value |
|---------|-------|
| Host | `localhost` |
| Port | `3306` |
| Database | `smartcart_pro` |
| User | `smartcart` |
| Password | `smartcart123` |

Dev credentials are in `docker-compose.yml` — **never use in production**.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Connection refused | Check host/port firewall; allow Render outbound IP |
| Access denied | Verify user grants on `smartcart_pro` |
| SSL required | Add SSL params to `DATABASE_URL` |
| Migration fails | Ensure DB exists; run `flask db current` to check state |
| Empty catalog | Run `python -m seed.seed_data` |
