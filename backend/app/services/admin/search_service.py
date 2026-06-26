"""Admin global search."""

from app.models.coupon import Coupon
from app.models.order import Order
from app.models.product import Product
from app.models.user import User


def global_search(query, limit=5):
    term = (query or "").strip()
    if len(term) < 2:
        return {"products": [], "users": [], "orders": [], "coupons": []}

    like = f"%{term}%"

    products = (
        Product.query.filter(Product.name.ilike(like))
        .limit(limit)
        .all()
    )
    users = (
        User.query.filter(
            User.role == "customer",
            (User.name.ilike(like)) | (User.email.ilike(like)),
        )
        .limit(limit)
        .all()
    )
    orders = (
        Order.query.filter(Order.order_number.ilike(like))
        .limit(limit)
        .all()
    )
    coupons = (
        Coupon.query.filter(Coupon.code.ilike(like))
        .limit(limit)
        .all()
    )

    return {
        "products": [
            {"id": p.id, "name": p.name, "slug": p.slug, "stock": p.stock}
            for p in products
        ],
        "users": [
            {"id": u.id, "name": u.name, "email": u.email}
            for u in users
        ],
        "orders": [
            {
                "id": o.id,
                "order_number": o.order_number,
                "status": o.status,
                "grand_total": float(o.grand_total),
            }
            for o in orders
        ],
        "coupons": [
            {"id": c.id, "code": c.code, "is_active": c.is_active}
            for c in coupons
        ],
    }
