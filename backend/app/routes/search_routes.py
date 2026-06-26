"""Search routes."""

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity

from app.middleware.auth_middleware import jwt_required_custom
from app.services.commerce_errors import CommerceServiceError
from app.services.recommendation_service import get_no_results
from app.services.search_history_service import (
    get_popular_searches,
    get_trending_searches,
    get_user_search_history,
    record_search,
)
from app.services.search_service import search_products, search_suggestions
from app.utils.response_helpers import error_response, success_response

search_bp = Blueprint("search", __name__)


@search_bp.route("/", methods=["GET"])
def search():
    data, meta = search_products(request.args)
    return success_response("Search results fetched.", data, meta)


@search_bp.route("/suggestions", methods=["GET"])
def suggestions():
    query = request.args.get("q", "")
    data = search_suggestions(query)
    return success_response("Suggestions fetched.", data)


@search_bp.route("/popular", methods=["GET"])
def popular():
    limit = request.args.get("limit", 8, type=int)
    return success_response("Popular searches fetched.", get_popular_searches(limit))


@search_bp.route("/trending", methods=["GET"])
def trending():
    limit = request.args.get("limit", 8, type=int)
    return success_response("Trending searches fetched.", get_trending_searches(limit))


@search_bp.route("/history", methods=["GET"])
@jwt_required_custom
def history():
    user_id = int(get_jwt_identity())
    return success_response("Search history fetched.", get_user_search_history(user_id))


@search_bp.route("/history", methods=["POST"])
@jwt_required_custom
def save_history():
    try:
        user_id = int(get_jwt_identity())
        query = (request.get_json() or {}).get("query", "")
        data = record_search(user_id, query)
        return success_response("Search saved.", data, status=201)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@search_bp.route("/no-results", methods=["GET"])
def no_results():
    query = request.args.get("q", "")
    limit = request.args.get("limit", 8, type=int)
    data = get_no_results(query, limit)
    return success_response("No-results recommendations fetched.", data)
