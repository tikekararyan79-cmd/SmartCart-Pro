"""Admin product management."""

from datetime import datetime, timezone

from marshmallow import Schema, ValidationError, fields, validates

from app.extensions import db
from app.models.product import Product, ProductImage
from app.models.stock_adjustment import StockAdjustment
from app.services.commerce_errors import CommerceServiceError
from app.utils.slugify import slugify, unique_slug


class ProductImageSchema(Schema):
    image_url = fields.Str(required=True)
    is_primary = fields.Bool(load_default=False)
    sort_order = fields.Int(load_default=0)


class AdminProductSchema(Schema):
    name = fields.Str(required=True)
    slug = fields.Str(required=False, allow_none=True)
    description = fields.Str(required=False, allow_none=True)
    short_description = fields.Str(required=False, allow_none=True)
    price = fields.Float(required=True)
    original_price = fields.Float(required=True)
    stock = fields.Int(load_default=0)
    category_id = fields.Int(required=True)
    brand_id = fields.Int(required=True)
    specifications = fields.Dict(required=False, load_default=dict)
    is_featured = fields.Bool(load_default=False)
    is_trending = fields.Bool(load_default=False)
    is_new_arrival = fields.Bool(load_default=False)
    is_best_seller = fields.Bool(load_default=False)
    is_deal = fields.Bool(load_default=False)
    delivery_days = fields.Int(load_default=3)
    is_active = fields.Bool(load_default=True)
    images = fields.List(fields.Nested(ProductImageSchema), load_default=list)

    @validates("name")
    def validate_name(self, value):
        if len(value.strip()) < 2:
            raise ValidationError("Product name must be at least 2 characters.")


def _validate(schema, data):
    try:
        return schema.load(data or {})
    except ValidationError as err:
        messages = err.messages
        first_error = next(iter(messages.values()))
        message = first_error[0] if isinstance(first_error, list) else str(first_error)
        raise CommerceServiceError(message, 400) from err


def _admin_product_dict(product):
    data = product.to_dict(include_details=True)
    data["is_active"] = product.is_active
    return data


def _apply_images(product, images_data):
    product.images.clear()
    for idx, img in enumerate(images_data):
        product.images.append(
            ProductImage(
                image_url=img["image_url"],
                is_primary=img.get("is_primary", False),
                sort_order=img.get("sort_order", idx),
            )
        )
    if product.images and not any(img.is_primary for img in product.images):
        product.images[0].is_primary = True


def list_products(page=1, per_page=20, search=None, category_id=None, active=None):
    page = max(1, page)
    per_page = min(max(1, per_page), 100)
    query = Product.query
    if search:
        query = query.filter(Product.name.ilike(f"%{search.strip()}%"))
    if category_id:
        query = query.filter_by(category_id=category_id)
    if active is not None:
        query = query.filter_by(is_active=active)
    total = query.count()
    items = (
        query.order_by(Product.updated_at.desc())
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return {
        "items": [_admin_product_dict(p) for p in items],
        "meta": {
            "page": page,
            "per_page": per_page,
            "total": total,
            "total_pages": (total + per_page - 1) // per_page if total else 0,
        },
    }


def get_product(product_id):
    product = Product.query.get(product_id)
    if not product:
        raise CommerceServiceError("Product not found.", 404)
    return _admin_product_dict(product)


def create_product(data):
    payload = _validate(AdminProductSchema(), data)
    base_slug = payload.get("slug") or slugify(payload["name"])
    payload["slug"] = unique_slug(Product, base_slug)
    images = payload.pop("images", [])
    product = Product(**payload)
    _apply_images(product, images)
    db.session.add(product)
    db.session.commit()
    return _admin_product_dict(product)


def update_product(product_id, data):
    product = Product.query.get(product_id)
    if not product:
        raise CommerceServiceError("Product not found.", 404)
    payload = _validate(AdminProductSchema(), data)
    if payload.get("slug"):
        payload["slug"] = unique_slug(Product, slugify(payload["slug"]), exclude_id=product.id)
    else:
        payload["slug"] = product.slug
    images = payload.pop("images", None)
    for key, value in payload.items():
        setattr(product, key, value)
    if images is not None:
        _apply_images(product, images)
    product.updated_at = datetime.now(timezone.utc)
    db.session.commit()
    return _admin_product_dict(product)


def set_product_status(product_id, is_active):
    product = Product.query.get(product_id)
    if not product:
        raise CommerceServiceError("Product not found.", 404)
    product.is_active = bool(is_active)
    db.session.commit()
    return _admin_product_dict(product)


def update_stock(product_id, new_stock, admin_id=None, reason="Admin stock update"):
    product = Product.query.get(product_id)
    if not product:
        raise CommerceServiceError("Product not found.", 404)
    if new_stock < 0:
        raise CommerceServiceError("Stock cannot be negative.", 400)
    previous = product.stock
    product.stock = int(new_stock)
    adjustment = StockAdjustment(
        product_id=product.id,
        previous_stock=previous,
        new_stock=product.stock,
        change_amount=product.stock - previous,
        reason=reason,
        admin_id=admin_id,
    )
    db.session.add(adjustment)
    db.session.commit()
    return {
        "product": _admin_product_dict(product),
        "adjustment": adjustment.to_dict(),
    }


def get_stock_history(product_id, limit=20):
    product = Product.query.get(product_id)
    if not product:
        raise CommerceServiceError("Product not found.", 404)
    rows = (
        StockAdjustment.query.filter_by(product_id=product_id)
        .order_by(StockAdjustment.created_at.desc())
        .limit(limit)
        .all()
    )
    return [row.to_dict() for row in rows]


def list_inventory_warnings():
    low_stock = Product.query.filter(
        Product.stock > 0, Product.stock <= 10, Product.is_active.is_(True)
    ).order_by(Product.stock.asc()).all()
    out_of_stock = Product.query.filter(
        Product.stock <= 0, Product.is_active.is_(True)
    ).order_by(Product.updated_at.desc()).all()
    return {
        "low_stock": [_admin_product_dict(p) for p in low_stock],
        "out_of_stock": [_admin_product_dict(p) for p in out_of_stock],
    }
