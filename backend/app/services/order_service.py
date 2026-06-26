"""Order management business logic."""

from app.extensions import db
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.services.cart_service import add_to_cart
from app.services.commerce_errors import CommerceServiceError

ORDER_STATUS_FLOW = [
    ("placed", "Order Placed"),
    ("confirmed", "Confirmed"),
    ("shipped", "Shipped"),
    ("out_for_delivery", "Out for Delivery"),
    ("delivered", "Delivered"),
]

CANCELLABLE_STATUSES = {"placed", "confirmed"}
CURRENT_STATUSES = {"placed", "confirmed", "shipped", "out_for_delivery"}


def build_status_timeline(order):
    if order.status == "cancelled":
        return [
            {
                "status": "cancelled",
                "label": "Cancelled",
                "completed": True,
                "timestamp": order.updated_at.isoformat()
                if order.updated_at
                else None,
            }
        ]

    status_order = [step[0] for step in ORDER_STATUS_FLOW]
    current_idx = (
        status_order.index(order.status)
        if order.status in status_order
        else 0
    )

    timeline = []
    for idx, (status, label) in enumerate(ORDER_STATUS_FLOW):
        timeline.append(
            {
                "status": status,
                "label": label,
                "completed": idx <= current_idx,
                "timestamp": order.created_at.isoformat()
                if idx == 0 and idx <= current_idx
                else None,
            }
        )
    return timeline


def list_orders(user_id, status=None):
    query = Order.query.filter_by(user_id=user_id)

    if status == "current":
        query = query.filter(Order.status.in_(CURRENT_STATUSES))
    elif status == "delivered":
        query = query.filter_by(status="delivered")
    elif status == "cancelled":
        query = query.filter_by(status="cancelled")
    elif status:
        query = query.filter_by(status=status)

    orders = query.order_by(Order.created_at.desc()).all()
    return [order.to_dict(include_items=False) for order in orders]


def get_order_detail(user_id, order_id):
    order = Order.query.filter_by(id=order_id, user_id=user_id).first()
    if not order:
        raise CommerceServiceError("Order not found.", 404)

    data = order.to_dict(include_items=True)
    data["timeline"] = build_status_timeline(order)
    return data


def cancel_order(user_id, order_id):
    order = Order.query.filter_by(id=order_id, user_id=user_id).first()
    if not order:
        raise CommerceServiceError("Order not found.", 404)

    if order.status not in CANCELLABLE_STATUSES:
        raise CommerceServiceError(
            "This order can no longer be cancelled.", 400
        )

    try:
        for item in order.items:
            product = db.session.get(Product, item.product_id)
            if product:
                product.stock += item.quantity

        order.status = "cancelled"
        db.session.commit()
        return order.to_dict()

    except Exception as exc:
        db.session.rollback()
        raise CommerceServiceError(
            "Unable to cancel order. Please try again.", 500
        ) from exc


def get_invoice_placeholder(user_id, order_id):
    order = Order.query.filter_by(id=order_id, user_id=user_id).first()
    if not order:
        raise CommerceServiceError("Order not found.", 404)

    return {
        "order_number": order.order_number,
        "message": "Invoice download will be available in a future release.",
        "available": False,
    }


def buy_again(user_id, order_id):
    order = Order.query.filter_by(id=order_id, user_id=user_id).first()
    if not order:
        raise CommerceServiceError("Order not found.", 404)

    added = []
    errors = []

    for item in order.items:
        product = Product.query.filter_by(
            id=item.product_id, is_active=True
        ).first()
        if not product or product.stock <= 0:
            errors.append(f"{item.product_name} is unavailable.")
            continue

        qty = min(item.quantity, product.stock)
        try:
            cart_item = add_to_cart(
                user_id, {"product_id": product.id, "quantity": qty}
            )
            added.append(cart_item)
        except CommerceServiceError as err:
            errors.append(f"{item.product_name}: {err.message}")

    return {"added_items": added, "errors": errors}
