"""Order routes."""

from flask import Blueprint, jsonify

order_bp = Blueprint("orders", __name__)


@order_bp.route("/", methods=["GET"])
def list_orders():
    return jsonify({"success": True, "message": "Orders endpoint — Phase 5", "data": []})


@order_bp.route("/<int:order_id>", methods=["GET"])
def order_detail(order_id):
    return jsonify(
        {
            "success": False,
            "message": f"Order detail {order_id} — Phase 5",
            "data": None,
        }
    ), 404


@order_bp.route("/<int:order_id>/cancel", methods=["POST"])
def cancel_order(order_id):
    return jsonify(
        {
            "success": False,
            "message": f"Cancel order {order_id} — Phase 5",
            "data": None,
        }
    ), 501


@order_bp.route("/<int:order_id>/invoice", methods=["GET"])
def order_invoice(order_id):
    return jsonify(
        {
            "success": False,
            "message": f"Invoice for order {order_id} — Phase 5",
            "data": None,
        }
    ), 404
