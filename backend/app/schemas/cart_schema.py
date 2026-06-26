"""Cart request validation."""

from marshmallow import Schema, ValidationError, fields, validates


class AddCartItemSchema(Schema):
    product_id = fields.Int(required=True)
    quantity = fields.Int(required=False, load_default=1)

    @validates("quantity")
    def validate_quantity(self, value):
        if value < 1:
            raise ValidationError("Quantity must be at least 1.")


class UpdateCartItemSchema(Schema):
    quantity = fields.Int(required=True)

    @validates("quantity")
    def validate_quantity(self, value):
        if value < 1:
            raise ValidationError("Quantity must be at least 1.")


class ApplyCouponSchema(Schema):
    code = fields.Str(required=True)
