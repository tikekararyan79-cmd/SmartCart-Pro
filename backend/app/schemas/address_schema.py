"""Address request validation."""

from marshmallow import Schema, ValidationError, fields, validates

from app.utils.validators import is_valid_phone


class AddressSchema(Schema):
    full_name = fields.Str(required=True)
    phone = fields.Str(required=True)
    address_line1 = fields.Str(required=True)
    address_line2 = fields.Str(required=False, allow_none=True, load_default=None)
    city = fields.Str(required=True)
    state = fields.Str(required=True)
    pincode = fields.Str(required=True)
    address_type = fields.Str(required=False, load_default="home")
    is_default = fields.Bool(required=False, load_default=False)

    @validates("full_name")
    def validate_name(self, value):
        if len(value.strip()) < 2:
            raise ValidationError("Full name must be at least 2 characters.")

    @validates("phone")
    def validate_phone(self, value):
        if not is_valid_phone(value):
            raise ValidationError("Phone must be a valid 10-digit mobile number.")

    @validates("pincode")
    def validate_pincode(self, value):
        if not value.isdigit() or len(value) != 6:
            raise ValidationError("Pincode must be a 6-digit number.")
