"""Marshmallow schemas for authentication requests."""

from marshmallow import Schema, ValidationError, fields, validates, validates_schema

from app.utils.validators import is_valid_email, is_valid_password, is_valid_phone


class RegisterSchema(Schema):
    name = fields.Str(required=True)
    email = fields.Email(required=True)
    phone = fields.Str(required=False, allow_none=True, load_default=None)
    password = fields.Str(required=True)

    @validates("name")
    def validate_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise ValidationError("Name must be at least 2 characters.")

    @validates("email")
    def validate_email(self, value):
        if not is_valid_email(value):
            raise ValidationError("Invalid email address.")

    @validates("phone")
    def validate_phone(self, value):
        if value and not is_valid_phone(value):
            raise ValidationError("Phone must be a valid 10-digit Indian mobile number.")

    @validates("password")
    def validate_password(self, value):
        if not is_valid_password(value):
            raise ValidationError("Password must be at least 8 characters.")


class LoginSchema(Schema):
    email = fields.Email(required=True)
    password = fields.Str(required=True)


class ForgotPasswordSchema(Schema):
    email = fields.Email(required=True)


class ResetPasswordSchema(Schema):
    token = fields.Str(required=True)
    password = fields.Str(required=True)

    @validates("password")
    def validate_password(self, value):
        if not is_valid_password(value):
            raise ValidationError("Password must be at least 8 characters.")


class RefreshTokenSchema(Schema):
    refresh_token = fields.Str(required=True)


class UpdateProfileSchema(Schema):
    name = fields.Str(required=False)
    phone = fields.Str(required=False, allow_none=True)

    @validates("name")
    def validate_name(self, value):
        if value is not None and len(value.strip()) < 2:
            raise ValidationError("Name must be at least 2 characters.")

    @validates("phone")
    def validate_phone(self, value):
        if value and not is_valid_phone(value):
            raise ValidationError("Phone must be a valid 10-digit Indian mobile number.")

    @validates_schema
    def validate_at_least_one(self, data, **kwargs):
        if not data.get("name") and "phone" not in data:
            raise ValidationError("At least one field must be provided.")
