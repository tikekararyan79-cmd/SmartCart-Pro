"""Checkout routes."""

from flask import Blueprint, jsonify

checkout_bp = Blueprint("checkout", __name__)


@checkout_bp.route("/validate", methods=["POST"])
def validate_checkout():
    return jsonify(
        {"success": False, "message": "Validate checkout — Phase 4", "data": None}
    ), 501


@checkout_bp.route("/place-order", methods=["POST"])
def place_order():
    return jsonify(
        {"success": False, "message": "Place order — Phase 4", "data": None}
    ), 501
