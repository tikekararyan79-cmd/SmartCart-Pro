"""Wishlist routes."""

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity

from app.middleware.auth_middleware import jwt_required_custom
from app.services.commerce_errors import CommerceServiceError
from app.services.wishlist_service import (
    add_to_wishlist,
    get_wishlist,
    move_to_cart,
    remove_from_wishlist,
)
from app.utils.response_helpers import error_response, success_response

wishlist_bp = Blueprint("wishlist", __name__)


@wishlist_bp.route("/", methods=["GET"])
@jwt_required_custom
def get_wishlist_route():
    try:
        user_id = int(get_jwt_identity())
        data = get_wishlist(user_id)
        return success_response("Wishlist fetched successfully.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@wishlist_bp.route("/", methods=["POST"])
@jwt_required_custom
def add_to_wishlist_route():
    try:
        user_id = int(get_jwt_identity())
        data = add_to_wishlist(user_id, request.get_json())
        return success_response("Added to wishlist.", data, status=201)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@wishlist_bp.route("/<int:item_id>", methods=["DELETE"])
@jwt_required_custom
def remove_from_wishlist_route(item_id):
    try:
        user_id = int(get_jwt_identity())
        data = remove_from_wishlist(user_id, item_id)
        return success_response("Removed from wishlist.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@wishlist_bp.route("/move-to-cart", methods=["POST"])
@jwt_required_custom
def move_to_cart_route():
    try:
        user_id = int(get_jwt_identity())
        data = move_to_cart(user_id, request.get_json())
        return success_response("Item moved to cart.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)
