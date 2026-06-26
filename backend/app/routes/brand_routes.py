"""Brand routes."""

from flask import Blueprint, request

from app.services.product_service import (
    ProductServiceError,
    get_brand_by_slug,
    get_products_by_brand_slug,
    list_brands,
)
from app.utils.response_helpers import error_response, success_response

brand_bp = Blueprint("brands", __name__)


@brand_bp.route("/", methods=["GET"])
def list_all_brands():
    data = list_brands()
    return success_response("Brands fetched successfully.", data)


@brand_bp.route("/<slug>", methods=["GET"])
def brand_detail(slug):
    try:
        brand = get_brand_by_slug(slug)
        _, products, meta = get_products_by_brand_slug(slug, request.args)
        return success_response(
            f"Brand '{slug}' fetched.",
            {"brand": brand, "products": products},
            meta,
        )
    except ProductServiceError as err:
        return error_response(err.message, status=err.status_code)
