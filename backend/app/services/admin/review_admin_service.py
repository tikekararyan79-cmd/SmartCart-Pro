"""Admin review moderation."""

from app.extensions import db
from app.models.review import Review
from app.services.commerce_errors import CommerceServiceError
from app.services.review_service import _sync_product_rating


def list_reviews(page=1, per_page=20, product_id=None, visible=None):
    page = max(1, page)
    per_page = min(max(1, per_page), 100)
    query = Review.query
    if product_id:
        query = query.filter_by(product_id=product_id)
    if visible is not None:
        query = query.filter_by(is_visible=visible)
    total = query.count()
    reviews = (
        query.order_by(Review.created_at.desc())
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return {
        "items": [review.to_dict() for review in reviews],
        "meta": {
            "page": page,
            "per_page": per_page,
            "total": total,
            "total_pages": (total + per_page - 1) // per_page if total else 0,
        },
    }


def set_review_visibility(review_id, is_visible):
    review = Review.query.get(review_id)
    if not review:
        raise CommerceServiceError("Review not found.", 404)
    review.is_visible = bool(is_visible)
    _sync_product_rating(review.product_id)
    db.session.commit()
    return review.to_dict()


def delete_review(review_id):
    review = Review.query.get(review_id)
    if not review:
        raise CommerceServiceError("Review not found.", 404)
    product_id = review.product_id
    db.session.delete(review)
    db.session.flush()
    _sync_product_rating(product_id)
    db.session.commit()
    return {"deleted": True, "id": review_id}
