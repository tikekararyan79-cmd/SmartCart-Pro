"""Cart routes."""

from flask import Blueprint, jsonify

cart_bp = Blueprint("cart", __name__)


@cart_bp.route("/", methods=["GET"])
def get_cart():
    return jsonify({"success": True, "message": "Cart endpoint — Phase 4", "data": []})


@cart_bp.route("/", methods=["POST"])
def add_to_cart():
    return jsonify(
        {"success": False, "message": "Add to cart — Phase 4", "data": None}
    ), 501


@cart_bp.route("/<int:item_id>", methods=["PUT"])
def update_cart_item(item_id):
    return jsonify(
        {
            "success": False,
            "message": f"Update cart item {item_id} — Phase 4",
            "data": None,
        }
    ), 501


@cart_bp.route("/<int:item_id>", methods=["DELETE"])
def remove_cart_item(item_id):
    return jsonify(
        {
            "success": False,
            "message": f"Remove cart item {item_id} — Phase 4",
            "data": None,
        }
    ), 501


@cart_bp.route("/apply-coupon", methods=["POST"])
def apply_coupon():
    return jsonify(
        {"success": False, "message": "Apply coupon — Phase 4", "data": None}
    ), 501
