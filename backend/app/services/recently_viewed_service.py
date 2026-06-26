"""Recently viewed products service."""

from datetime import datetime, timezone

from app.settings.recommendation_settings import LIMITS, REASON_LABELS
from app.extensions import db
from app.models.product import Product
from app.models.recently_viewed import RecentlyViewed
from app.services.commerce_errors import CommerceServiceError


def _cleanup_invalid_entries(user_id):
    rows = RecentlyViewed.query.filter_by(user_id=user_id).all()
    removed = False
    for row in rows:
        product = Product.query.get(row.product_id)
        if not product or not product.is_active:
            db.session.delete(row)
            removed = True
    if removed:
        db.session.commit()


def track_recently_viewed(user_id, product_id):
    product = Product.query.filter_by(id=product_id, is_active=True).first()
    if not product:
        raise CommerceServiceError("Product not found.", 404)

    _cleanup_invalid_entries(user_id)

    existing = RecentlyViewed.query.filter_by(
        user_id=user_id, product_id=product_id
    ).first()
    now = datetime.now(timezone.utc)
    if existing:
        existing.viewed_at = now
    else:
        db.session.add(
            RecentlyViewed(user_id=user_id, product_id=product_id, viewed_at=now)
        )

    db.session.commit()

    rows = (
        RecentlyViewed.query.filter_by(user_id=user_id)
        .order_by(RecentlyViewed.viewed_at.desc())
        .all()
    )
    max_stored = LIMITS["recently_viewed_max_stored"]
    if len(rows) > max_stored:
        for row in rows[max_stored:]:
            db.session.delete(row)
        db.session.commit()

    return {"tracked": True, "product_id": product_id}


def list_recently_viewed(user_id, limit=None):
    if not user_id:
        return []

    _cleanup_invalid_entries(user_id)
    limit = limit or LIMITS["recently_viewed"]

    rows = (
        RecentlyViewed.query.filter_by(user_id=user_id)
        .join(Product)
        .filter(Product.is_active.is_(True), Product.stock > 0)
        .order_by(RecentlyViewed.viewed_at.desc())
        .limit(limit)
        .all()
    )

    items = []
    for row in rows:
        if not row.product:
            continue
        items.append(
            {
                "product": row.product.to_dict(),
                "reason": REASON_LABELS["viewed"].format(name=row.product.name),
                "reason_key": "viewed",
                "viewed_at": row.viewed_at.isoformat() if row.viewed_at else None,
            }
        )
    return items


def sync_recently_viewed(user_id, product_ids):
    if not product_ids:
        return list_recently_viewed(user_id)

    for product_id in product_ids[: LIMITS["recently_viewed_max_stored"]]:
        try:
            track_recently_viewed(user_id, product_id)
        except CommerceServiceError:
            continue

    return list_recently_viewed(user_id)
