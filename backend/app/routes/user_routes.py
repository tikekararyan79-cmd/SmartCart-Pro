"""User profile and address routes."""

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity

from app.middleware.auth_middleware import jwt_required_custom
from app.services.address_service import (
    create_address,
    delete_address,
    list_addresses,
    update_address,
)
from app.services.auth_service import (
    AuthServiceError,
    get_user_profile,
    update_user_profile,
)
from app.services.commerce_errors import CommerceServiceError
from app.utils.response_helpers import error_response, success_response

user_bp = Blueprint("users", __name__)


@user_bp.route("/profile", methods=["GET"])
@jwt_required_custom
def get_profile():
    try:
        user_id = int(get_jwt_identity())
        data = get_user_profile(user_id)
        return success_response("Profile fetched successfully.", data)
    except AuthServiceError as err:
        return error_response(err.message, status=err.status_code)


@user_bp.route("/profile", methods=["PUT"])
@jwt_required_custom
def update_profile():
    try:
        user_id = int(get_jwt_identity())
        data = update_user_profile(user_id, request.get_json())
        return success_response("Profile updated successfully.", data)
    except AuthServiceError as err:
        return error_response(err.message, status=err.status_code)


@user_bp.route("/addresses", methods=["GET"])
@jwt_required_custom
def list_addresses_route():
    try:
        user_id = int(get_jwt_identity())
        data = list_addresses(user_id)
        return success_response("Addresses fetched successfully.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@user_bp.route("/addresses", methods=["POST"])
@jwt_required_custom
def create_address_route():
    try:
        user_id = int(get_jwt_identity())
        data = create_address(user_id, request.get_json())
        return success_response("Address created successfully.", data, status=201)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@user_bp.route("/addresses/<int:address_id>", methods=["PUT"])
@jwt_required_custom
def update_address_route(address_id):
    try:
        user_id = int(get_jwt_identity())
        data = update_address(user_id, address_id, request.get_json())
        return success_response("Address updated successfully.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@user_bp.route("/addresses/<int:address_id>", methods=["DELETE"])
@jwt_required_custom
def delete_address_route(address_id):
    try:
        user_id = int(get_jwt_identity())
        data = delete_address(user_id, address_id)
        return success_response("Address deleted successfully.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@user_bp.route("/recently-viewed", methods=["GET"])
@jwt_required_custom
def recently_viewed():
    return success_response("Recently viewed — Phase 6", [])
