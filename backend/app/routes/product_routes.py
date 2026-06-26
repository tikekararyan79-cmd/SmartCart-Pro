"""Product routes."""

from flask import Blueprint, request

from app.services.product_service import (
    ProductServiceError,
    get_best_sellers,
    get_deals,
    get_featured_products,
    get_new_arrivals,
    get_product_by_slug,
    get_recommended_products,
    get_trending_products,
    list_products,
)
from app.utils.response_helpers import error_response, success_response

product_bp = Blueprint("products", __name__)


@product_bp.route("/", methods=["GET"])
def list_all_products():
    try:
        data, meta = list_products(request.args)
        return success_response("Products fetched successfully.", data, meta)
    except ProductServiceError as err:
        return error_response(err.message, status=err.status_code)


@product_bp.route("/featured", methods=["GET"])
def featured_products():
    limit = request.args.get("limit", 12, type=int)
    data = get_featured_products(limit)
    return success_response("Featured products fetched.", data)


@product_bp.route("/deals", methods=["GET"])
def deals():
    limit = request.args.get("limit", 12, type=int)
    data = get_deals(limit)
    return success_response("Today's deals fetched.", data)


@product_bp.route("/trending", methods=["GET"])
def trending():
    limit = request.args.get("limit", 12, type=int)
    data = get_trending_products(limit)
    return success_response("Trending products fetched.", data)


@product_bp.route("/new-arrivals", methods=["GET"])
def new_arrivals():
    limit = request.args.get("limit", 12, type=int)
    data = get_new_arrivals(limit)
    return success_response("New arrivals fetched.", data)


@product_bp.route("/best-sellers", methods=["GET"])
def best_sellers():
    limit = request.args.get("limit", 12, type=int)
    data = get_best_sellers(limit)
    return success_response("Best sellers fetched.", data)


@product_bp.route("/recommended", methods=["GET"])
def recommended():
    slug = request.args.get("slug")
    limit = request.args.get("limit", 8, type=int)
    data = get_recommended_products(slug, limit)
    return success_response("Recommended products fetched.", data)


@product_bp.route("/<slug>", methods=["GET"])
def product_detail(slug):
    try:
        data = get_product_by_slug(slug)
        return success_response("Product fetched successfully.", data)
    except ProductServiceError as err:
        return error_response(err.message, status=err.status_code)
