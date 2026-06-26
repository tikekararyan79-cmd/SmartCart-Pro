"""Wishlist routes."""

from flask import Blueprint, jsonify

wishlist_bp = Blueprint("wishlist", __name__)


@wishlist_bp.route("/", methods=["GET"])
def get_wishlist():
    return jsonify(
        {"success": True, "message": "Wishlist endpoint — Phase 5", "data": []}
    )


@wishlist_bp.route("/", methods=["POST"])
def add_to_wishlist():
    return jsonify(
        {"success": False, "message": "Add to wishlist — Phase 5", "data": None}
    ), 501


@wishlist_bp.route("/<int:item_id>", methods=["DELETE"])
def remove_from_wishlist(item_id):
    return jsonify(
        {
            "success": False,
            "message": f"Remove wishlist item {item_id} — Phase 5",
            "data": None,
        }
    ), 501


@wishlist_bp.route("/move-to-cart", methods=["POST"])
def move_to_cart():
    return jsonify(
        {"success": False, "message": "Move to cart — Phase 5", "data": None}
    ), 501
