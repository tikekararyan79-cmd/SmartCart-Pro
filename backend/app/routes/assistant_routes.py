"""Smart assistant routes."""

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

from app.services.assistant_service import (
    get_quick_replies,
    get_welcome_message,
    handle_message,
)
from app.services.commerce_errors import CommerceServiceError
from app.utils.response_helpers import error_response, success_response

assistant_bp = Blueprint("assistant", __name__)


def _optional_user_id():
    try:
        verify_jwt_in_request(optional=True)
        identity = get_jwt_identity()
        return int(identity) if identity else None
    except Exception:
        return None


@assistant_bp.route("/quick-replies", methods=["GET"])
def quick_replies():
    return success_response(
        "Quick replies fetched.",
        {
            "welcome_message": get_welcome_message(),
            "quick_replies": get_quick_replies(),
        },
    )


@assistant_bp.route("/message", methods=["POST"])
def assistant_message():
    try:
        user_id = _optional_user_id()
        payload = request.get_json() or {}
        message = payload.get("message", "")
        data = handle_message(message, user_id=user_id)
        return success_response("Assistant replied.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)
