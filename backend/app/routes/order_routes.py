"""Order routes."""

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity

from app.middleware.auth_middleware import jwt_required_custom
from app.services.commerce_errors import CommerceServiceError
from app.services.order_service import (
    buy_again,
    cancel_order,
    get_invoice_placeholder,
    get_order_detail,
    list_orders,
)
from app.utils.response_helpers import error_response, success_response

order_bp = Blueprint("orders", __name__)


@order_bp.route("/", methods=["GET"])
@jwt_required_custom
def list_orders_route():
    try:
        user_id = int(get_jwt_identity())
        status = request.args.get("status")
        data = list_orders(user_id, status)
        return success_response("Orders fetched successfully.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@order_bp.route("/<int:order_id>", methods=["GET"])
@jwt_required_custom
def order_detail_route(order_id):
    try:
        user_id = int(get_jwt_identity())
        data = get_order_detail(user_id, order_id)
        return success_response("Order fetched successfully.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@order_bp.route("/<int:order_id>/cancel", methods=["POST"])
@jwt_required_custom
def cancel_order_route(order_id):
    try:
        user_id = int(get_jwt_identity())
        data = cancel_order(user_id, order_id)
        return success_response("Order cancelled successfully.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@order_bp.route("/<int:order_id>/invoice", methods=["GET"])
@jwt_required_custom
def order_invoice_route(order_id):
    try:
        user_id = int(get_jwt_identity())
        data = get_invoice_placeholder(user_id, order_id)
        return success_response("Invoice information fetched.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@order_bp.route("/<int:order_id>/buy-again", methods=["POST"])
@jwt_required_custom
def buy_again_route(order_id):
    try:
        user_id = int(get_jwt_identity())
        data = buy_again(user_id, order_id)
        return success_response("Items added to cart.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)
