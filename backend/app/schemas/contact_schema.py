"""Contact inquiry request validation."""

from marshmallow import Schema, ValidationError, fields, validates

from app.utils.validators import is_valid_email, is_valid_phone

CONTACT_CATEGORIES = [
    {"id": "orders", "label": "Orders"},
    {"id": "payments", "label": "Payments"},
    {"id": "returns", "label": "Returns & Refunds"},
    {"id": "delivery", "label": "Delivery"},
    {"id": "account", "label": "Account"},
    {"id": "products", "label": "Products"},
    {"id": "general", "label": "General Inquiry"},
]

ALLOWED_CATEGORY_IDS = {item["id"] for item in CONTACT_CATEGORIES}


class ContactInquirySchema(Schema):
    name = fields.Str(required=True)
    email = fields.Email(required=True)
    phone = fields.Str(required=False, allow_none=True, load_default=None)
    subject = fields.Str(required=True)
    message = fields.Str(required=True)
    category = fields.Str(required=True)

    @validates("name")
    def validate_name(self, value):
        if len(value.strip()) < 2:
            raise ValidationError("Name must be at least 2 characters.")

    @validates("email")
    def validate_email(self, value):
        if not is_valid_email(value):
            raise ValidationError("Please enter a valid email address.")

    @validates("phone")
    def validate_phone(self, value):
        if value and not is_valid_phone(value):
            raise ValidationError("Phone must be a valid 10-digit mobile number.")

    @validates("subject")
    def validate_subject(self, value):
        if len(value.strip()) < 3:
            raise ValidationError("Subject must be at least 3 characters.")

    @validates("message")
    def validate_message(self, value):
        if len(value.strip()) < 10:
            raise ValidationError("Message must be at least 10 characters.")

    @validates("category")
    def validate_category(self, value):
        if value not in ALLOWED_CATEGORY_IDS:
            raise ValidationError("Please select a valid inquiry category.")
