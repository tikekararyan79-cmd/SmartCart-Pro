"""Admin category management."""

from datetime import datetime, timezone

from marshmallow import Schema, ValidationError, fields

from app.extensions import db
from app.models.category import Category
from app.services.commerce_errors import CommerceServiceError
from app.utils.slugify import slugify, unique_slug


class AdminCategorySchema(Schema):
    name = fields.Str(required=True)
    slug = fields.Str(required=False, allow_none=True)
    description = fields.Str(required=False, allow_none=True)
    image_url = fields.Str(required=False, allow_none=True)
    is_active = fields.Bool(load_default=True)


def _validate(schema, data):
    try:
        return schema.load(data or {})
    except ValidationError as err:
        messages = err.messages
        first_error = next(iter(messages.values()))
        message = first_error[0] if isinstance(first_error, list) else str(first_error)
        raise CommerceServiceError(message, 400) from err


def list_categories():
    items = Category.query.order_by(Category.name.asc()).all()
    return [item.to_dict() for item in items]


def create_category(data):
    payload = _validate(AdminCategorySchema(), data)
    payload["slug"] = unique_slug(Category, slugify(payload.get("slug") or payload["name"]))
    category = Category(**payload, created_at=datetime.now(timezone.utc))
    db.session.add(category)
    db.session.commit()
    return category.to_dict()


def update_category(category_id, data):
    category = Category.query.get(category_id)
    if not category:
        raise CommerceServiceError("Category not found.", 404)
    payload = _validate(AdminCategorySchema(), data)
    if payload.get("slug"):
        payload["slug"] = unique_slug(
            Category, slugify(payload["slug"]), exclude_id=category.id
        )
    else:
        payload["slug"] = category.slug
    for key, value in payload.items():
        setattr(category, key, value)
    db.session.commit()
    return category.to_dict()


def set_category_status(category_id, is_active):
    category = Category.query.get(category_id)
    if not category:
        raise CommerceServiceError("Category not found.", 404)
    category.is_active = bool(is_active)
    db.session.commit()
    return category.to_dict()
