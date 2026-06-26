"""Wishlist business logic."""

from marshmallow import ValidationError

from app.extensions import db
from app.models.product import Product
from app.models.wishlist import WishlistItem
from app.schemas.wishlist_schema import AddWishlistSchema, MoveToCartSchema
from app.services.cart_service import add_to_cart
from app.services.commerce_errors import CommerceServiceError


def _validate_schema(schema, data):
    try:
        return schema.load(data or {})
    except ValidationError as err:
        messages = err.messages
        first_error = next(iter(messages.values()))
        message = first_error[0] if isinstance(first_error, list) else str(first_error)
        raise CommerceServiceError(message, 400) from err


def get_wishlist(user_id):
    items = (
        WishlistItem.query.filter_by(user_id=user_id)
        .order_by(WishlistItem.created_at.desc())
        .all()
    )
    return [item.to_dict() for item in items]


def add_to_wishlist(user_id, data):
    payload = _validate_schema(AddWishlistSchema(), data)
    product = Product.query.filter_by(
        id=payload["product_id"], is_active=True
    ).first()
    if not product:
        raise CommerceServiceError("Product not found.", 404)

    existing = WishlistItem.query.filter_by(
        user_id=user_id, product_id=product.id
    ).first()
    if existing:
        raise CommerceServiceError("Product is already in your wishlist.", 409)

    item = WishlistItem(user_id=user_id, product_id=product.id)
    db.session.add(item)
    db.session.commit()
    return item.to_dict()


def remove_from_wishlist(user_id, item_id):
    item = WishlistItem.query.filter_by(id=item_id, user_id=user_id).first()
    if not item:
        raise CommerceServiceError("Wishlist item not found.", 404)
    db.session.delete(item)
    db.session.commit()
    return {"removed": True}


def move_to_cart(user_id, data):
    payload = _validate_schema(MoveToCartSchema(), data)
    item = WishlistItem.query.filter_by(id=payload["item_id"], user_id=user_id).first()
    if not item:
        raise CommerceServiceError("Wishlist item not found.", 404)

    cart_item = add_to_cart(user_id, {"product_id": item.product_id, "quantity": 1})
    db.session.delete(item)
    db.session.commit()

    return {
        "cart_item": cart_item,
        "removed_from_wishlist": True,
    }
