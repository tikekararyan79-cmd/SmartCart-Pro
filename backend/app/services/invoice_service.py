"""Invoice data builder."""

from app.models.order import Order
from app.services.commerce_errors import CommerceServiceError


def build_invoice(user_id, order_id):
    order = Order.query.filter_by(id=order_id, user_id=user_id).first()
    if not order:
        raise CommerceServiceError("Order not found.", 404)

    items = []
    for item in order.items:
        line_total = float(item.price) * item.quantity
        items.append(
            {
                "product_name": item.product_name,
                "product_image": item.product_image,
                "quantity": item.quantity,
                "unit_price": float(item.price),
                "line_total": line_total,
            }
        )

    return {
        "available": True,
        "invoice_number": order.order_number,
        "order_id": order.id,
        "order_number": order.order_number,
        "order_status": order.status,
        "payment_method": order.payment_method,
        "payment_status": order.payment_status,
        "created_at": order.created_at.isoformat() if order.created_at else None,
        "billing_address": order.address.to_dict() if order.address else None,
        "items": items,
        "summary": {
            "subtotal": float(order.subtotal),
            "discount": float(order.discount),
            "delivery_charge": float(order.delivery_charge),
            "tax": float(order.tax),
            "grand_total": float(order.grand_total),
        },
        "seller": {
            "name": "SmartCart Pro",
            "note": "This is a computer-generated invoice.",
        },
    }
