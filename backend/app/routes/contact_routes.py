"""Contact inquiry routes."""

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

from app.services.commerce_errors import CommerceServiceError
from app.services.contact_service import create_contact_inquiry, get_contact_categories
from app.utils.response_helpers import error_response, success_response

contact_bp = Blueprint("contact", __name__)


@contact_bp.route("/categories", methods=["GET"])
def contact_categories():
    return success_response("Contact categories fetched.", get_contact_categories())


@contact_bp.route("", methods=["POST"])
def submit_contact():
    try:
        user_id = None
        try:
            verify_jwt_in_request(optional=True)
            identity = get_jwt_identity()
            if identity:
                user_id = int(identity)
        except Exception:
            user_id = None

        data = create_contact_inquiry(request.get_json(), user_id=user_id)
        return success_response(
            "Your inquiry has been submitted. Our support team will respond shortly.",
            data,
            status=201,
        )
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)
