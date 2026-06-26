"""Category routes."""

from flask import Blueprint, request

from app.services.product_service import (
    ProductServiceError,
    get_products_by_category_slug,
    list_categories,
)
from app.utils.response_helpers import error_response, success_response

category_bp = Blueprint("categories", __name__)


@category_bp.route("/", methods=["GET"])
def list_all_categories():
    data = list_categories()
    return success_response("Categories fetched successfully.", data)


@category_bp.route("/<slug>", methods=["GET"])
def category_detail(slug):
    try:
        category, products, meta = get_products_by_category_slug(slug, request.args)
        return success_response(
            f"Category '{slug}' fetched.",
            {"category": category, "products": products},
            meta,
        )
    except ProductServiceError as err:
        return error_response(err.message, status=err.status_code)
