"""Checkout routes."""

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity

from app.middleware.auth_middleware import jwt_required_custom
from app.services.checkout_service import place_order, validate_checkout
from app.services.commerce_errors import CommerceServiceError
from app.utils.response_helpers import error_response, success_response

checkout_bp = Blueprint("checkout", __name__)


@checkout_bp.route("/validate", methods=["POST"])
@jwt_required_custom
def validate_checkout_route():
    try:
        user_id = int(get_jwt_identity())
        data = validate_checkout(user_id, request.get_json())
        return success_response("Checkout validated successfully.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@checkout_bp.route("/place-order", methods=["POST"])
@jwt_required_custom
def place_order_route():
    try:
        user_id = int(get_jwt_identity())
        data = place_order(user_id, request.get_json())
        return success_response("Order placed successfully.", data, status=201)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)
