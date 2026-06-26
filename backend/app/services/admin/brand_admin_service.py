"""Admin brand management."""

from datetime import datetime, timezone

from marshmallow import Schema, ValidationError, fields

from app.extensions import db
from app.models.brand import Brand
from app.services.commerce_errors import CommerceServiceError
from app.utils.slugify import slugify, unique_slug


class AdminBrandSchema(Schema):
    name = fields.Str(required=True)
    slug = fields.Str(required=False, allow_none=True)
    logo_url = fields.Str(required=False, allow_none=True)
    is_active = fields.Bool(load_default=True)


def _validate(schema, data):
    try:
        return schema.load(data or {})
    except ValidationError as err:
        messages = err.messages
        first_error = next(iter(messages.values()))
        message = first_error[0] if isinstance(first_error, list) else str(first_error)
        raise CommerceServiceError(message, 400) from err


def list_brands():
    items = Brand.query.order_by(Brand.name.asc()).all()
    return [item.to_dict() for item in items]


def create_brand(data):
    payload = _validate(AdminBrandSchema(), data)
    payload["slug"] = unique_slug(Brand, slugify(payload.get("slug") or payload["name"]))
    brand = Brand(**payload, created_at=datetime.now(timezone.utc))
    db.session.add(brand)
    db.session.commit()
    return brand.to_dict()


def update_brand(brand_id, data):
    brand = Brand.query.get(brand_id)
    if not brand:
        raise CommerceServiceError("Brand not found.", 404)
    payload = _validate(AdminBrandSchema(), data)
    if payload.get("slug"):
        payload["slug"] = unique_slug(Brand, slugify(payload["slug"]), exclude_id=brand.id)
    else:
        payload["slug"] = brand.slug
    for key, value in payload.items():
        setattr(brand, key, value)
    db.session.commit()
    return brand.to_dict()


def set_brand_status(brand_id, is_active):
    brand = Brand.query.get(brand_id)
    if not brand:
        raise CommerceServiceError("Brand not found.", 404)
    brand.is_active = bool(is_active)
    db.session.commit()
    return brand.to_dict()
