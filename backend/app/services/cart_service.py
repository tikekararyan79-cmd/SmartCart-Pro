"""Cart business logic."""

from marshmallow import ValidationError

from app.extensions import db
from app.models.cart import CartItem
from app.models.product import Product
from app.schemas.cart_schema import AddCartItemSchema, ApplyCouponSchema, UpdateCartItemSchema
from app.services.commerce_errors import CommerceServiceError
from app.services.coupon_service import calculate_discount, validate_coupon
from app.utils.pricing import calculate_order_totals


def _validate_schema(schema, data):
    try:
        return schema.load(data or {})
    except ValidationError as err:
        messages = err.messages
        first_error = next(iter(messages.values()))
        message = first_error[0] if isinstance(first_error, list) else str(first_error)
        raise CommerceServiceError(message, 400) from err


def _get_product_or_error(product_id):
    product = Product.query.filter_by(id=product_id, is_active=True).first()
    if not product:
        raise CommerceServiceError("Product not found.", 404)
    if product.stock <= 0:
        raise CommerceServiceError("Product is out of stock.", 400)
    return product


def _validate_stock(product, quantity):
    if quantity < 1:
        raise CommerceServiceError("Quantity must be at least 1.", 400)
    if quantity > product.stock:
        raise CommerceServiceError(
            f"Only {product.stock} items available in stock.", 400
        )


def _build_summary(items, discount=0):
    subtotal = sum(
        float(item.product.price) * item.quantity for item in items if item.product
    )
    item_count = sum(item.quantity for item in items)
    summary = calculate_order_totals(subtotal, discount)
    summary["item_count"] = item_count
    return summary


def get_cart(user_id, coupon_code=None):
    items = (
        CartItem.query.filter_by(user_id=user_id)
        .order_by(CartItem.updated_at.desc())
        .all()
    )
    discount = 0
    coupon_data = None
    subtotal = sum(
        float(item.product.price) * item.quantity for item in items if item.product
    )

    if coupon_code:
        coupon = validate_coupon(coupon_code, subtotal)
        discount = calculate_discount(coupon, subtotal)
        coupon_data = coupon.to_dict()

    return {
        "items": [item.to_dict() for item in items],
        "coupon": coupon_data,
        "summary": _build_summary(items, discount),
    }


def add_to_cart(user_id, data):
    payload = _validate_schema(AddCartItemSchema(), data)
    product = _get_product_or_error(payload["product_id"])
    quantity = payload["quantity"]

    existing = CartItem.query.filter_by(
        user_id=user_id, product_id=product.id
    ).first()

    new_qty = quantity if not existing else existing.quantity + quantity
    _validate_stock(product, new_qty)

    if existing:
        existing.quantity = new_qty
        item = existing
    else:
        item = CartItem(user_id=user_id, product_id=product.id, quantity=quantity)
        db.session.add(item)

    db.session.commit()
    return item.to_dict()


def update_cart_item(user_id, item_id, data):
    payload = _validate_schema(UpdateCartItemSchema(), data)
    item = CartItem.query.filter_by(id=item_id, user_id=user_id).first()
    if not item:
        raise CommerceServiceError("Cart item not found.", 404)

    product = _get_product_or_error(item.product_id)
    _validate_stock(product, payload["quantity"])
    item.quantity = payload["quantity"]
    db.session.commit()
    return item.to_dict()


def remove_cart_item(user_id, item_id):
    item = CartItem.query.filter_by(id=item_id, user_id=user_id).first()
    if not item:
        raise CommerceServiceError("Cart item not found.", 404)
    db.session.delete(item)
    db.session.commit()
    return get_cart(user_id)


def apply_coupon_to_cart(user_id, data):
    payload = _validate_schema(ApplyCouponSchema(), data)
    items = CartItem.query.filter_by(user_id=user_id).all()
    if not items:
        raise CommerceServiceError("Your cart is empty.", 400)

    subtotal = sum(
        float(item.product.price) * item.quantity for item in items if item.product
    )
    coupon = validate_coupon(payload["code"], subtotal)
    discount = calculate_discount(coupon, subtotal)

    return {
        "coupon": coupon.to_dict(),
        "discount": discount,
        "summary": _build_summary(items, discount),
    }


def clear_cart(user_id):
    CartItem.query.filter_by(user_id=user_id).delete()
    db.session.flush()


def get_cart_items_for_checkout(user_id):
    items = CartItem.query.filter_by(user_id=user_id).all()
    if not items:
        raise CommerceServiceError("Your cart is empty.", 400)
    return items
