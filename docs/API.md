# SmartCart Pro API Documentation

Base URL: `http://localhost:5000/api/v1`

## Response Format

```json
{
  "success": true,
  "message": "Description",
  "data": {},
  "meta": { "page": 1, "total": 0 }
}
```

## Health Check

| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/health` | Public |

## Authentication (Phase 1)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login, returns JWT |
| POST | `/auth/logout` | Logout |
| POST | `/auth/forgot-password` | Dev: returns reset token |
| POST | `/auth/reset-password` | Reset with token |
| POST | `/auth/refresh-token` | Refresh access token |

## Products (Phase 2)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | List products (paginated) |
| GET | `/products/:slug` | Product detail |
| GET | `/products/featured` | Featured products |
| GET | `/products/deals` | Today's deals |
| GET | `/products/trending` | Trending products |
| GET | `/products/new-arrivals` | New arrivals |
| GET | `/products/best-sellers` | Best sellers |

## Search (Phase 3)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/search?q=&category=&brand=&min_price=&max_price=&rating=&sort=` | Search & filter |
| GET | `/search/suggestions?q=` | Autocomplete suggestions |

## Cart (Phase 4)

| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/cart` | JWT |
| POST | `/cart` | JWT |
| PUT | `/cart/:item_id` | JWT |
| DELETE | `/cart/:item_id` | JWT |
| POST | `/cart/apply-coupon` | JWT |

## Checkout (Phase 4)

| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/checkout/validate` | JWT |
| POST | `/checkout/place-order` | JWT |

Payment methods: `cod`, `upi` (placeholder)

## Orders (Phase 5)

| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/orders` | JWT |
| GET | `/orders/:id` | JWT |
| POST | `/orders/:id/cancel` | JWT |
| GET | `/orders/:id/invoice` | JWT |

## Wishlist (Phase 5)

| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/wishlist` | JWT |
| POST | `/wishlist` | JWT |
| DELETE | `/wishlist/:item_id` | JWT |
| POST | `/wishlist/move-to-cart` | JWT |

## Users (Phase 1 & 6)

| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/users/profile` | JWT |
| PUT | `/users/profile` | JWT |
| GET | `/users/addresses` | JWT |
| POST | `/users/addresses` | JWT |
| PUT | `/users/addresses/:id` | JWT |
| DELETE | `/users/addresses/:id` | JWT |
| GET | `/users/recently-viewed` | JWT |
