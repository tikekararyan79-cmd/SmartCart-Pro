"""Authentication routes."""

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.middleware.auth_middleware import jwt_required_custom
from app.services.auth_service import (
    AuthServiceError,
    forgot_password,
    login_user,
    logout_user,
    refresh_access_token,
    register_user,
    reset_password,
)
from app.utils.response_helpers import error_response, success_response

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    try:
        data = register_user(request.get_json())
        return success_response("Account created successfully.", data, status=201)
    except AuthServiceError as err:
        return error_response(err.message, status=err.status_code)


@auth_bp.route("/login", methods=["POST"])
def login():
    try:
        data = login_user(request.get_json())
        return success_response("Login successful.", data)
    except AuthServiceError as err:
        return error_response(err.message, status=err.status_code)


@auth_bp.route("/logout", methods=["POST"])
@jwt_required_custom
def logout():
    user_id = int(get_jwt_identity())
    data = logout_user(user_id)
    return success_response(data["message"], None)


@auth_bp.route("/forgot-password", methods=["POST"])
def forgot_password_route():
    try:
        data = forgot_password(request.get_json())
        return success_response(data["message"], data)
    except AuthServiceError as err:
        return error_response(err.message, status=err.status_code)


@auth_bp.route("/reset-password", methods=["POST"])
def reset_password_route():
    try:
        data = reset_password(request.get_json())
        return success_response(data["message"], None)
    except AuthServiceError as err:
        return error_response(err.message, status=err.status_code)


@auth_bp.route("/refresh-token", methods=["POST"])
@jwt_required(refresh=True)
def refresh_token_route():
    try:
        user_id = int(get_jwt_identity())
        data = refresh_access_token(user_id)
        return success_response("Token refreshed successfully.", data)
    except AuthServiceError as err:
        return error_response(err.message, status=err.status_code)
