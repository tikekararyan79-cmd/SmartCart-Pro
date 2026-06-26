"""Checkout request validation."""

from marshmallow import Schema, ValidationError, fields, validates_schema


class CheckoutItemSchema(Schema):
    product_id = fields.Int(required=True)
    quantity = fields.Int(required=True)

    @validates_schema
    def validate_quantity(self, data, **kwargs):
        if data.get("quantity", 0) < 1:
            raise ValidationError("Quantity must be at least 1.", "quantity")


class CheckoutSchema(Schema):
    source = fields.Str(required=True)
    address_id = fields.Int(required=True)
    payment_method = fields.Str(required=True)
    coupon_code = fields.Str(required=False, allow_none=True, load_default=None)
    items = fields.List(fields.Nested(CheckoutItemSchema), required=False)

    @validates_schema
    def validate_payload(self, data, **kwargs):
        source = data.get("source")
        if source not in ("cart", "buy_now"):
            raise ValidationError("Source must be 'cart' or 'buy_now'.", "source")

        payment = data.get("payment_method")
        if payment not in ("cod", "upi"):
            raise ValidationError("Payment method must be 'cod' or 'upi'.", "payment_method")

        if source == "buy_now":
            items = data.get("items") or []
            if not items:
                raise ValidationError(
                    "Items are required for buy now checkout.", "items"
                )
