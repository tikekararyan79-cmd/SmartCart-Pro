"""Review routes."""

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity

from app.middleware.auth_middleware import jwt_required_custom
from app.services.commerce_errors import CommerceServiceError
from app.services.review_service import create_review, list_product_reviews, user_can_review
from app.utils.response_helpers import error_response, success_response

review_bp = Blueprint("reviews", __name__)


@review_bp.route("/product/<int:product_id>", methods=["GET"])
def product_reviews(product_id):
    try:
        page = request.args.get("page", 1, type=int)
        per_page = request.args.get("per_page", 10, type=int)
        data = list_product_reviews(product_id, page, per_page)
        return success_response("Reviews fetched successfully.", data["items"], meta=data["meta"])
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@review_bp.route("/product/<int:product_id>", methods=["POST"])
@jwt_required_custom
def add_review(product_id):
    try:
        user_id = int(get_jwt_identity())
        data = create_review(user_id, product_id, request.get_json())
        return success_response("Review submitted successfully.", data, status=201)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@review_bp.route("/product/<int:product_id>/eligibility", methods=["GET"])
@jwt_required_custom
def review_eligibility(product_id):
    try:
        user_id = int(get_jwt_identity())
        can_review = user_can_review(user_id, product_id)
        return success_response(
            "Review eligibility fetched.",
            {
                "can_review": can_review,
                "message": (
                    "You can submit a review for this product."
                    if can_review
                    else "Reviews are available only after delivery of a purchased product."
                ),
            },
        )
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)
