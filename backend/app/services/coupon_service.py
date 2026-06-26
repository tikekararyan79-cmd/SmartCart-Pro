"""Coupon validation and discount calculation."""

from datetime import datetime, timezone

from app.models.coupon import Coupon
from app.services.commerce_errors import CommerceServiceError


def validate_coupon(code, subtotal):
    coupon = Coupon.query.filter(
        Coupon.code == code.strip().upper(), Coupon.is_active.is_(True)
    ).first()

    if not coupon:
        raise CommerceServiceError("Invalid or expired coupon code.", 400)

    if coupon.expires_at and coupon.expires_at < datetime.now(timezone.utc):
        raise CommerceServiceError("This coupon has expired.", 400)

    if coupon.usage_limit is not None and coupon.used_count >= coupon.usage_limit:
        raise CommerceServiceError("This coupon has reached its usage limit.", 400)

    if float(subtotal) < float(coupon.min_order_amount):
        raise CommerceServiceError(
            f"Minimum order amount of ₹{float(coupon.min_order_amount):.0f} required.",
            400,
        )

    return coupon


def calculate_discount(coupon, subtotal):
    subtotal = float(subtotal)
    if coupon.discount_type == "percent":
        discount = subtotal * (float(coupon.discount_value) / 100)
        if coupon.max_discount:
            discount = min(discount, float(coupon.max_discount))
    else:
        discount = float(coupon.discount_value)

    return round(min(discount, subtotal), 2)
