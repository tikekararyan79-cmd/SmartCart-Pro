"""Admin coupon management."""

from datetime import datetime, timezone

from marshmallow import Schema, ValidationError, fields

from app.extensions import db
from app.models.coupon import Coupon
from app.services.commerce_errors import CommerceServiceError


class AdminCouponSchema(Schema):
    code = fields.Str(required=True)
    description = fields.Str(required=False, allow_none=True)
    discount_type = fields.Str(required=True)
    discount_value = fields.Float(required=True)
    min_order_amount = fields.Float(load_default=0)
    max_discount = fields.Float(required=False, allow_none=True)
    usage_limit = fields.Int(required=False, allow_none=True)
    is_active = fields.Bool(load_default=True)
    expires_at = fields.DateTime(required=False, allow_none=True)


def _validate(schema, data):
    try:
        return schema.load(data or {})
    except ValidationError as err:
        messages = err.messages
        first_error = next(iter(messages.values()))
        message = first_error[0] if isinstance(first_error, list) else str(first_error)
        raise CommerceServiceError(message, 400) from err


def _coupon_dict(coupon):
    data = coupon.to_dict()
    data["usage_limit"] = coupon.usage_limit
    data["used_count"] = coupon.used_count
    return data


def list_coupons():
    items = Coupon.query.order_by(Coupon.created_at.desc()).all()
    return [_coupon_dict(c) for c in items]


def create_coupon(data):
    payload = _validate(AdminCouponSchema(), data)
    payload["code"] = payload["code"].upper().strip()
    if Coupon.query.filter_by(code=payload["code"]).first():
        raise CommerceServiceError("Coupon code already exists.", 409)
    if payload["discount_type"] not in {"percent", "flat"}:
        raise CommerceServiceError("Discount type must be percent or flat.", 400)
    coupon = Coupon(**payload, created_at=datetime.now(timezone.utc))
    db.session.add(coupon)
    db.session.commit()
    return _coupon_dict(coupon)


def update_coupon(coupon_id, data):
    coupon = Coupon.query.get(coupon_id)
    if not coupon:
        raise CommerceServiceError("Coupon not found.", 404)
    payload = _validate(AdminCouponSchema(), data)
    payload["code"] = payload["code"].upper().strip()
    existing = Coupon.query.filter_by(code=payload["code"]).first()
    if existing and existing.id != coupon.id:
        raise CommerceServiceError("Coupon code already exists.", 409)
    for key, value in payload.items():
        setattr(coupon, key, value)
    db.session.commit()
    return _coupon_dict(coupon)


def set_coupon_status(coupon_id, is_active):
    coupon = Coupon.query.get(coupon_id)
    if not coupon:
        raise CommerceServiceError("Coupon not found.", 404)
    coupon.is_active = bool(is_active)
    db.session.commit()
    return _coupon_dict(coupon)
