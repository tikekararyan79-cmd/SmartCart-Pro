"""Admin order management."""

from datetime import datetime

from sqlalchemy import or_

from app.extensions import db
from app.models.order import Order
from app.models.product import Product
from app.models.user import User
from app.services.commerce_errors import CommerceServiceError
from app.services.order_service import CANCELLABLE_STATUSES, build_status_timeline

ALLOWED_STATUSES = {
    "placed",
    "confirmed",
    "shipped",
    "out_for_delivery",
    "delivered",
    "cancelled",
}


def _order_admin_dict(order, include_items=True):
    user = User.query.get(order.user_id)
    data = order.to_dict(include_items=include_items)
    data["customer"] = {
        "id": user.id if user else None,
        "name": user.name if user else "Unknown",
        "email": user.email if user else None,
    }
    data["timeline"] = build_status_timeline(order)
    return data


def list_orders(
    page=1,
    per_page=20,
    status=None,
    payment_status=None,
    payment_method=None,
    search=None,
    date_from=None,
    date_to=None,
):
    page = max(1, page)
    per_page = min(max(1, per_page), 100)
    query = Order.query

    if status:
        query = query.filter_by(status=status)
    if payment_status:
        query = query.filter_by(payment_status=payment_status)
    if payment_method:
        query = query.filter_by(payment_method=payment_method)
    if search:
        term = f"%{search.strip()}%"
        user_ids = [
            u.id
            for u in User.query.filter(
                or_(User.name.ilike(term), User.email.ilike(term))
            ).all()
        ]
        query = query.filter(
            or_(Order.order_number.ilike(term), Order.user_id.in_(user_ids or [-1]))
        )
    if date_from:
        query = query.filter(Order.created_at >= datetime.fromisoformat(date_from))
    if date_to:
        query = query.filter(Order.created_at <= datetime.fromisoformat(date_to))

    total = query.count()
    orders = (
        query.order_by(Order.created_at.desc())
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return {
        "items": [_order_admin_dict(o, include_items=False) for o in orders],
        "meta": {
            "page": page,
            "per_page": per_page,
            "total": total,
            "total_pages": (total + per_page - 1) // per_page if total else 0,
        },
    }


def get_order(order_id):
    order = Order.query.get(order_id)
    if not order:
        raise CommerceServiceError("Order not found.", 404)
    return _order_admin_dict(order, include_items=True)


def update_order_status(order_id, status):
    if status not in ALLOWED_STATUSES:
        raise CommerceServiceError("Invalid order status.", 400)

    order = Order.query.get(order_id)
    if not order:
        raise CommerceServiceError("Order not found.", 404)

    if status == "cancelled" and order.status != "cancelled":
        if order.status not in CANCELLABLE_STATUSES:
            raise CommerceServiceError("This order can no longer be cancelled.", 400)
        for item in order.items:
            product = db.session.get(Product, item.product_id)
            if product:
                product.stock += item.quantity

    order.status = status
    db.session.commit()
    return _order_admin_dict(order, include_items=True)
