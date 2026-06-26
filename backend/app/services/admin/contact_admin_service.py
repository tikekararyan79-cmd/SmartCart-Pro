"""Admin contact inquiry management."""

from app.extensions import db
from app.models.contact_inquiry import ContactInquiry
from app.services.commerce_errors import CommerceServiceError

ALLOWED_STATUSES = {"new", "in_progress", "resolved"}


def list_inquiries(page=1, per_page=20, status=None, category=None):
    page = max(1, page)
    per_page = min(max(1, per_page), 100)
    query = ContactInquiry.query
    if status:
        query = query.filter_by(status=status)
    if category:
        query = query.filter_by(category=category)
    total = query.count()
    items = (
        query.order_by(ContactInquiry.created_at.desc())
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return {
        "items": [item.to_dict() for item in items],
        "meta": {
            "page": page,
            "per_page": per_page,
            "total": total,
            "total_pages": (total + per_page - 1) // per_page if total else 0,
        },
    }


def get_inquiry(inquiry_id):
    inquiry = ContactInquiry.query.get(inquiry_id)
    if not inquiry:
        raise CommerceServiceError("Contact inquiry not found.", 404)
    return inquiry.to_dict()


def update_inquiry_status(inquiry_id, status):
    if status not in ALLOWED_STATUSES:
        raise CommerceServiceError("Invalid inquiry status.", 400)
    inquiry = ContactInquiry.query.get(inquiry_id)
    if not inquiry:
        raise CommerceServiceError("Contact inquiry not found.", 404)
    inquiry.status = status
    db.session.commit()
    return inquiry.to_dict()
