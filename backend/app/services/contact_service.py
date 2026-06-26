"""Contact inquiry business logic."""

from marshmallow import ValidationError

from app.extensions import db
from app.models.contact_inquiry import ContactInquiry
from app.schemas.contact_schema import CONTACT_CATEGORIES, ContactInquirySchema
from app.services.commerce_errors import CommerceServiceError


def _validate_schema(schema, data):
    try:
        return schema.load(data or {})
    except ValidationError as err:
        messages = err.messages
        first_error = next(iter(messages.values()))
        message = first_error[0] if isinstance(first_error, list) else str(first_error)
        raise CommerceServiceError(message, 400) from err


def get_contact_categories():
    return CONTACT_CATEGORIES


def create_contact_inquiry(data, user_id=None):
    payload = _validate_schema(ContactInquirySchema(), data)

    inquiry = ContactInquiry(
        name=payload["name"].strip(),
        email=payload["email"].strip().lower(),
        phone=payload.get("phone") or None,
        subject=payload["subject"].strip(),
        message=payload["message"].strip(),
        category=payload["category"],
        user_id=user_id,
    )
    db.session.add(inquiry)
    db.session.commit()

    return {
        "id": inquiry.id,
        "reference": f"SCP-{inquiry.id:06d}",
    }
