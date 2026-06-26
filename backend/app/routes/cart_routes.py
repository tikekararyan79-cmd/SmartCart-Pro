"""Cart routes."""

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity

from app.middleware.auth_middleware import jwt_required_custom
from app.services.cart_service import (
    add_to_cart,
    apply_coupon_to_cart,
    get_cart,
    remove_cart_item,
    update_cart_item,
)
from app.services.commerce_errors import CommerceServiceError
from app.utils.response_helpers import error_response, success_response

cart_bp = Blueprint("cart", __name__)


@cart_bp.route("/", methods=["GET"])
@jwt_required_custom
def get_cart_route():
    try:
        user_id = int(get_jwt_identity())
        coupon_code = request.args.get("coupon_code")
        data = get_cart(user_id, coupon_code)
        return success_response("Cart fetched successfully.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@cart_bp.route("/", methods=["POST"])
@jwt_required_custom
def add_to_cart_route():
    try:
        user_id = int(get_jwt_identity())
        data = add_to_cart(user_id, request.get_json())
        return success_response("Item added to cart.", data, status=201)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@cart_bp.route("/<int:item_id>", methods=["PUT"])
@jwt_required_custom
def update_cart_item_route(item_id):
    try:
        user_id = int(get_jwt_identity())
        data = update_cart_item(user_id, item_id, request.get_json())
        return success_response("Cart item updated.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@cart_bp.route("/<int:item_id>", methods=["DELETE"])
@jwt_required_custom
def remove_cart_item_route(item_id):
    try:
        user_id = int(get_jwt_identity())
        data = remove_cart_item(user_id, item_id)
        return success_response("Item removed from cart.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@cart_bp.route("/apply-coupon", methods=["POST"])
@jwt_required_custom
def apply_coupon_route():
    try:
        user_id = int(get_jwt_identity())
        data = apply_coupon_to_cart(user_id, request.get_json())
        return success_response("Coupon applied successfully.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)
