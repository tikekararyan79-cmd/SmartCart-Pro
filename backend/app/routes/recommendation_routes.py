"""Recommendation routes."""

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

from app.services.recommendation_service import (
    get_bought_together,
    get_for_you,
    get_home_bundle,
    get_no_results,
    get_similar,
)
from app.utils.response_helpers import success_response

recommendation_bp = Blueprint("recommendations", __name__)


def _optional_user_id():
    try:
        verify_jwt_in_request(optional=True)
        identity = get_jwt_identity()
        return int(identity) if identity else None
    except Exception:
        return None


@recommendation_bp.route("/for-you", methods=["GET"])
def for_you():
    user_id = _optional_user_id()
    limit = request.args.get("limit", 12, type=int)
    data = get_for_you(user_id, limit)
    return success_response("Recommendations fetched.", data)


@recommendation_bp.route("/similar", methods=["GET"])
def similar():
    slug = request.args.get("slug")
    limit = request.args.get("limit", 8, type=int)
    data = get_similar(slug, limit)
    return success_response("Similar products fetched.", data)


@recommendation_bp.route("/bought-together", methods=["GET"])
def bought_together():
    slug = request.args.get("slug")
    limit = request.args.get("limit", 4, type=int)
    data = get_bought_together(slug, limit)
    return success_response("Bought together suggestions fetched.", data)


@recommendation_bp.route("/home", methods=["GET"])
def home_bundle():
    user_id = _optional_user_id()
    data = get_home_bundle(user_id)
    return success_response("Personalized home fetched.", data)


@recommendation_bp.route("/no-results", methods=["GET"])
def no_results():
    query = request.args.get("q", "")
    limit = request.args.get("limit", 8, type=int)
    data = get_no_results(query, limit)
    return success_response("No-results recommendations fetched.", data)
