"""Search routes."""

from flask import Blueprint, request

from app.services.search_service import search_products, search_suggestions
from app.utils.response_helpers import success_response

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
