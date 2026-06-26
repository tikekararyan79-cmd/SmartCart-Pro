# SmartCart Pro Database Schema

Database: MySQL 8.x  
Name: `smartcart_pro`

## Tables

### users
| Column | Type | Notes |
|--------|------|-------|
| id | INT PK | Auto increment |
| email | VARCHAR(255) UK | Unique |
| password_hash | VARCHAR(255) | bcrypt |
| name | VARCHAR(120) | |
| phone | VARCHAR(20) | Optional |
| role | VARCHAR(20) | Default: customer |
| created_at | DATETIME | |
| updated_at | DATETIME | |

### categories
| Column | Type | Notes |
|--------|------|-------|
| id | INT PK | |
| name | VARCHAR(100) UK | |
| slug | VARCHAR(120) UK | Indexed |
| description | TEXT | |
| image_url | VARCHAR(500) | |
| is_active | BOOLEAN | Default: true |

### brands
| Column | Type | Notes |
|--------|------|-------|
| id | INT PK | |
| name | VARCHAR(100) UK | |
| slug | VARCHAR(120) UK | |
| logo_url | VARCHAR(500) | |
| is_active | BOOLEAN | |

### products
| Column | Type | Notes |
|--------|------|-------|
| id | INT PK | |
| name | VARCHAR(255) | Indexed |
| slug | VARCHAR(280) UK | |
| description | TEXT | |
| price | DECIMAL(10,2) | Selling price |
| original_price | DECIMAL(10,2) | MRP |
| stock | INT | |
| rating_avg | FLOAT | Default: 0 |
| review_count | INT | Default: 0 |
| specifications | JSON | |
| is_featured | BOOLEAN | |
| is_trending | BOOLEAN | |
| is_new_arrival | BOOLEAN | |
| is_best_seller | BOOLEAN | |
| category_id | FK → categories | |
| brand_id | FK → brands | |

### product_images
| Column | Type | Notes |
|--------|------|-------|
| id | INT PK | |
| product_id | FK → products | |
| image_url | VARCHAR(500) | |
| is_primary | BOOLEAN | |
| sort_order | INT | |

### cart_items
Unique constraint on (user_id, product_id)

### orders / order_items
Order statuses: placed, confirmed, shipped, out_for_delivery, delivered, cancelled

### wishlist_items
Unique constraint on (user_id, product_id)

### reviews
Rating 1–5

### addresses
Indian pincode validation (6 digits)

### coupons
Types: percentage, flat

### recently_viewed
Unique constraint on (user_id, product_id)

## Migrations

```bash
cd backend
flask db init          # First time only
flask db migrate -m "Initial schema"
flask db upgrade
python -m seed.seed_data
```

Current Alembic head: **`007_smart_features`** (Phase 9 — recommendations, search history, assistant logs).

## Seed Data (Phase 2)

Indian e-commerce categories: Electronics, Fashion, Home & Kitchen, Beauty, Sports, Grocery

Brands: Samsung, Nike, Lakme, Prestige, etc.

Products with realistic INR pricing, discounts, ratings, and stock levels.
