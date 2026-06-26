"""Admin user management."""

from app.models.order import Order
from app.models.user import User
from app.services.commerce_errors import CommerceServiceError


def _user_dict(user):
    order_count = Order.query.filter_by(user_id=user.id).count()
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
        "is_blocked": user.is_blocked,
        "order_count": order_count,
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


def list_users(page=1, per_page=20, search=None):
    page = max(1, page)
    per_page = min(max(1, per_page), 100)
    query = User.query.filter_by(role="customer")
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            (User.name.ilike(term)) | (User.email.ilike(term))
        )
    total = query.count()
    users = (
        query.order_by(User.created_at.desc())
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return {
        "items": [_user_dict(u) for u in users],
        "meta": {
            "page": page,
            "per_page": per_page,
            "total": total,
            "total_pages": (total + per_page - 1) // per_page if total else 0,
        },
    }


def get_user(user_id):
    user = User.query.filter_by(id=user_id, role="customer").first()
    if not user:
        raise CommerceServiceError("User not found.", 404)
    data = _user_dict(user)
    data["recent_orders"] = [
        {
            "id": order.id,
            "order_number": order.order_number,
            "status": order.status,
            "grand_total": float(order.grand_total),
            "created_at": order.created_at.isoformat() if order.created_at else None,
        }
        for order in Order.query.filter_by(user_id=user.id)
        .order_by(Order.created_at.desc())
        .limit(5)
        .all()
    ]
    return data


def set_user_blocked(user_id, is_blocked, admin_id):
    if user_id == admin_id:
        raise CommerceServiceError("You cannot block your own account.", 400)
    user = User.query.filter_by(id=user_id, role="customer").first()
    if not user:
        raise CommerceServiceError("User not found.", 404)
    user.is_blocked = bool(is_blocked)
    from app.extensions import db

    db.session.commit()
    return _user_dict(user)
