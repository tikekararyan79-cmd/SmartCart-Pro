"""Checkout validation and order placement."""

import secrets
from datetime import datetime, timezone

from flask import current_app
from marshmallow import ValidationError

from app.extensions import db
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.schemas.checkout_schema import CheckoutSchema
from app.services.address_service import get_address
from app.services.cart_service import clear_cart, get_cart_items_for_checkout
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


def _generate_order_number():
    date_part = datetime.now(timezone.utc).strftime("%Y%m%d")
    random_part = secrets.token_hex(3).upper()
    return f"SC-{date_part}-{random_part}"


def _resolve_checkout_items(user_id, payload):
    if payload["source"] == "cart":
        cart_items = get_cart_items_for_checkout(user_id)
        return [
            {
                "product": item.product,
                "product_id": item.product_id,
                "quantity": item.quantity,
            }
            for item in cart_items
            if item.product
        ]

    items = []
    for entry in payload.get("items", []):
        product = Product.query.filter_by(
            id=entry["product_id"], is_active=True
        ).first()
        if not product:
            raise CommerceServiceError(
                f"Product {entry['product_id']} not found.", 404
            )
        items.append(
            {
                "product": product,
                "product_id": product.id,
                "quantity": entry["quantity"],
            }
        )
    return items


def _validate_items_stock(items):
    for entry in items:
        product = entry["product"]
        qty = entry["quantity"]
        if product.stock <= 0:
            raise CommerceServiceError(f"{product.name} is out of stock.", 400)
        if qty > product.stock:
            raise CommerceServiceError(
                f"Only {product.stock} units of {product.name} available.", 400
            )


def _compute_checkout_totals(items, coupon_code=None):
    subtotal = sum(
        float(entry["product"].price) * entry["quantity"] for entry in items
    )
    discount = 0
    coupon = None
    if coupon_code:
        coupon = validate_coupon(coupon_code, subtotal)
        discount = calculate_discount(coupon, subtotal)

    totals = calculate_order_totals(subtotal, discount)
    totals["item_count"] = sum(entry["quantity"] for entry in items)
    return totals, coupon, discount


def _payment_status_for_method(payment_method):
    if payment_method == "cod":
        return "cod_pending"
    if payment_method == "upi":
        return "upi_pending"
    return "pending"


def _validate_payment_method(payment_method):
    if payment_method == "cod" and not current_app.config.get("PAYMENT_COD_ENABLED", True):
        raise CommerceServiceError("Cash on Delivery is currently unavailable.", 400)
    if payment_method == "upi" and not current_app.config.get("PAYMENT_UPI_ENABLED", True):
        raise CommerceServiceError("UPI payment is currently unavailable.", 400)


def validate_checkout(user_id, data):
    payload = _validate_schema(CheckoutSchema(), data)
    _validate_payment_method(payload["payment_method"])
    get_address(user_id, payload["address_id"])
    items = _resolve_checkout_items(user_id, payload)
    _validate_items_stock(items)
    totals, coupon, discount = _compute_checkout_totals(
        items, payload.get("coupon_code")
    )

    return {
        "valid": True,
        "items": [
            {
                "product_id": entry["product_id"],
                "product_name": entry["product"].name,
                "quantity": entry["quantity"],
                "price": float(entry["product"].price),
                "line_total": float(entry["product"].price) * entry["quantity"],
            }
            for entry in items
        ],
        "coupon": coupon.to_dict() if coupon else None,
        "summary": totals,
    }


def place_order(user_id, data):
    payload = _validate_schema(CheckoutSchema(), data)
    _validate_payment_method(payload["payment_method"])
    address = get_address(user_id, payload["address_id"])
    items = _resolve_checkout_items(user_id, payload)
    _validate_items_stock(items)
    totals, coupon, discount = _compute_checkout_totals(
        items, payload.get("coupon_code")
    )

    try:
        order = Order(
            order_number=_generate_order_number(),
            user_id=user_id,
            address_id=address.id,
            coupon_id=coupon.id if coupon else None,
            status="placed",
            subtotal=totals["subtotal"],
            tax=totals["tax"],
            delivery_charge=totals["delivery_charge"],
            discount=discount,
            grand_total=totals["grand_total"],
            payment_method=payload["payment_method"],
            payment_status=_payment_status_for_method(payload["payment_method"]),
        )
        db.session.add(order)
        db.session.flush()

        for entry in items:
            product = entry["product"]
            primary_image = product.images[0].image_url if product.images else None
            db.session.add(
                OrderItem(
                    order_id=order.id,
                    product_id=product.id,
                    product_name=product.name,
                    product_image=primary_image,
                    price=product.price,
                    quantity=entry["quantity"],
                )
            )
            product.stock -= entry["quantity"]

        if coupon:
            coupon.used_count += 1

        if payload["source"] == "cart":
            clear_cart(user_id)

        db.session.commit()
        return order.to_dict()

    except CommerceServiceError:
        db.session.rollback()
        raise
    except Exception as exc:
        db.session.rollback()
        raise CommerceServiceError(
            "Unable to place order. Please try again.", 500
        ) from exc
