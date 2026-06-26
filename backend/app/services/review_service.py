"""Review business logic."""

from marshmallow import ValidationError

from app.extensions import db
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.review import Review
from app.schemas.review_schema import CreateReviewSchema
from app.services.commerce_errors import CommerceServiceError


def _validate_schema(schema, data):
    try:
        return schema.load(data or {})
    except ValidationError as err:
        messages = err.messages
        first_error = next(iter(messages.values()))
        message = first_error[0] if isinstance(first_error, list) else str(first_error)
        raise CommerceServiceError(message, 400) from err


def _user_has_delivered_purchase(user_id, product_id):
    return (
        db.session.query(OrderItem.id)
        .join(Order, OrderItem.order_id == Order.id)
        .filter(
            Order.user_id == user_id,
            Order.status == "delivered",
            OrderItem.product_id == product_id,
        )
        .first()
        is not None
    )


def _sync_product_rating(product_id):
    product = db.session.get(Product, product_id)
    if not product:
        return

    stats = (
        db.session.query(
            db.func.avg(Review.rating),
            db.func.count(Review.id),
        )
        .filter(Review.product_id == product_id, Review.is_visible.is_(True))
        .first()
    )

    avg_rating, review_count = stats
    product.rating_avg = round(float(avg_rating or 0), 1)
    product.review_count = int(review_count or 0)
    db.session.flush()


def list_product_reviews(product_id, page=1, per_page=10):
    product = Product.query.filter_by(id=product_id, is_active=True).first()
    if not product:
        raise CommerceServiceError("Product not found.", 404)

    page = max(1, page)
    per_page = min(max(1, per_page), 20)

    query = Review.query.filter_by(
        product_id=product_id, is_visible=True
    ).order_by(Review.created_at.desc())
    total = query.count()
    reviews = query.offset((page - 1) * per_page).limit(per_page).all()

    return {
        "items": [review.to_dict() for review in reviews],
        "meta": {
            "page": page,
            "per_page": per_page,
            "total": total,
            "total_pages": (total + per_page - 1) // per_page if total else 0,
        },
    }


def create_review(user_id, product_id, data):
    payload = _validate_schema(CreateReviewSchema(), data)

    product = Product.query.filter_by(id=product_id, is_active=True).first()
    if not product:
        raise CommerceServiceError("Product not found.", 404)

    if not _user_has_delivered_purchase(user_id, product_id):
        raise CommerceServiceError(
            "You can review this product only after it has been delivered.",
            403,
        )

    existing = Review.query.filter_by(user_id=user_id, product_id=product_id).first()
    if existing:
        raise CommerceServiceError("You have already reviewed this product.", 409)

    review = Review(
        user_id=user_id,
        product_id=product_id,
        rating=payload["rating"],
        title=(payload.get("title") or "").strip() or None,
        comment=(payload.get("comment") or "").strip() or None,
    )
    db.session.add(review)
    db.session.flush()
    _sync_product_rating(product_id)
    db.session.commit()
    return review.to_dict()


def user_can_review(user_id, product_id):
    if Review.query.filter_by(user_id=user_id, product_id=product_id).first():
        return False
    return _user_has_delivered_purchase(user_id, product_id)
