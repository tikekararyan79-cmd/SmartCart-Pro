"""Admin panel routes."""

from flask import Blueprint, request, send_from_directory
from flask_jwt_extended import get_jwt_identity
import os

from app.middleware.admin_middleware import admin_required
from app.services.admin.brand_admin_service import (
    create_brand,
    list_brands,
    set_brand_status,
    update_brand,
)
from app.services.admin.category_admin_service import (
    create_category,
    list_categories,
    set_category_status,
    update_category,
)
from app.services.admin.contact_admin_service import (
    get_inquiry,
    list_inquiries,
    update_inquiry_status,
)
from app.services.admin.coupon_admin_service import (
    create_coupon,
    list_coupons,
    set_coupon_status,
    update_coupon,
)
from app.services.admin.dashboard_service import get_full_dashboard
from app.services.admin.export_service import (
    export_contact_inquiries,
    export_orders,
    export_users,
)
from app.services.admin.order_admin_service import get_order, list_orders, update_order_status
from app.services.admin.product_admin_service import (
    create_product,
    get_product,
    get_stock_history,
    list_inventory_warnings,
    list_products,
    set_product_status,
    update_product,
    update_stock,
)
from app.services.admin.review_admin_service import (
    delete_review,
    list_reviews,
    set_review_visibility,
)
from app.services.admin.search_service import global_search
from app.services.admin.user_admin_service import get_user, list_users, set_user_blocked
from app.services.commerce_errors import CommerceServiceError
from app.utils.file_upload import save_upload
from app.utils.response_helpers import error_response, success_response
from flask import current_app

admin_bp = Blueprint("admin", __name__)


@admin_bp.route("/dashboard", methods=["GET"])
@admin_required
def dashboard():
    return success_response("Dashboard fetched.", get_full_dashboard())


@admin_bp.route("/search", methods=["GET"])
@admin_required
def search():
    query = request.args.get("q", "")
    data = global_search(query)
    return success_response("Search results fetched.", data)


@admin_bp.route("/export/orders", methods=["GET"])
@admin_required
def export_orders_csv():
    content, filename = export_orders()
    from flask import Response

    return Response(
        content,
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@admin_bp.route("/export/users", methods=["GET"])
@admin_required
def export_users_csv():
    content, filename = export_users()
    from flask import Response

    return Response(
        content,
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@admin_bp.route("/export/contact-inquiries", methods=["GET"])
@admin_required
def export_contact_csv():
    content, filename = export_contact_inquiries()
    from flask import Response

    return Response(
        content,
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@admin_bp.route("/upload", methods=["POST"])
@admin_required
def upload_files():
    files = request.files.getlist("files") or request.files.getlist("file")
    if not files:
        return error_response("No files uploaded.", status=400)
    urls = []
    try:
        for file in files:
            urls.append(save_upload(file, subfolder="products"))
        return success_response("Files uploaded.", {"urls": urls})
    except ValueError as err:
        return error_response(str(err), status=400)


@admin_bp.route("/products", methods=["GET"])
@admin_required
def products_list():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)
    search = request.args.get("search")
    category_id = request.args.get("category_id", type=int)
    active = request.args.get("active")
    active_filter = None
    if active is not None:
        active_filter = active.lower() == "true"
    data = list_products(page, per_page, search, category_id, active_filter)
    return success_response("Products fetched.", data["items"], meta=data["meta"])


@admin_bp.route("/products", methods=["POST"])
@admin_required
def products_create():
    try:
        data = create_product(request.get_json())
        return success_response("Product created.", data, status=201)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/products/inventory", methods=["GET"])
@admin_required
def products_inventory():
    return success_response("Inventory warnings fetched.", list_inventory_warnings())


@admin_bp.route("/products/<int:product_id>", methods=["GET"])
@admin_required
def products_detail(product_id):
    try:
        return success_response("Product fetched.", get_product(product_id))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/products/<int:product_id>", methods=["PUT"])
@admin_required
def products_update(product_id):
    try:
        return success_response("Product updated.", update_product(product_id, request.get_json()))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/products/<int:product_id>/status", methods=["PATCH"])
@admin_required
def products_status(product_id):
    try:
        is_active = (request.get_json() or {}).get("is_active", True)
        return success_response("Product status updated.", set_product_status(product_id, is_active))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/products/<int:product_id>/stock", methods=["PATCH"])
@admin_required
def products_stock(product_id):
    try:
        payload = request.get_json() or {}
        admin_id = int(get_jwt_identity())
        data = update_stock(
            product_id,
            payload.get("stock"),
            admin_id=admin_id,
            reason=payload.get("reason"),
        )
        return success_response("Stock updated.", data)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/products/<int:product_id>/stock-history", methods=["GET"])
@admin_required
def products_stock_history(product_id):
    try:
        return success_response("Stock history fetched.", get_stock_history(product_id))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/categories", methods=["GET"])
@admin_required
def categories_list():
    return success_response("Categories fetched.", list_categories())


@admin_bp.route("/categories", methods=["POST"])
@admin_required
def categories_create():
    try:
        return success_response("Category created.", create_category(request.get_json()), status=201)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/categories/<int:category_id>", methods=["PUT"])
@admin_required
def categories_update(category_id):
    try:
        return success_response("Category updated.", update_category(category_id, request.get_json()))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/categories/<int:category_id>/status", methods=["PATCH"])
@admin_required
def categories_status(category_id):
    try:
        is_active = (request.get_json() or {}).get("is_active", True)
        return success_response("Category status updated.", set_category_status(category_id, is_active))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/brands", methods=["GET"])
@admin_required
def brands_list():
    return success_response("Brands fetched.", list_brands())


@admin_bp.route("/brands", methods=["POST"])
@admin_required
def brands_create():
    try:
        return success_response("Brand created.", create_brand(request.get_json()), status=201)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/brands/<int:brand_id>", methods=["PUT"])
@admin_required
def brands_update(brand_id):
    try:
        return success_response("Brand updated.", update_brand(brand_id, request.get_json()))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/brands/<int:brand_id>/status", methods=["PATCH"])
@admin_required
def brands_status(brand_id):
    try:
        is_active = (request.get_json() or {}).get("is_active", True)
        return success_response("Brand status updated.", set_brand_status(brand_id, is_active))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/orders", methods=["GET"])
@admin_required
def orders_list():
    data = list_orders(
        page=request.args.get("page", 1, type=int),
        per_page=request.args.get("per_page", 20, type=int),
        status=request.args.get("status"),
        payment_status=request.args.get("payment_status"),
        payment_method=request.args.get("payment_method"),
        search=request.args.get("search"),
        date_from=request.args.get("date_from"),
        date_to=request.args.get("date_to"),
    )
    return success_response("Orders fetched.", data["items"], meta=data["meta"])


@admin_bp.route("/orders/<int:order_id>", methods=["GET"])
@admin_required
def orders_detail(order_id):
    try:
        return success_response("Order fetched.", get_order(order_id))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/orders/<int:order_id>/status", methods=["PATCH"])
@admin_required
def orders_status(order_id):
    try:
        status = (request.get_json() or {}).get("status")
        return success_response("Order status updated.", update_order_status(order_id, status))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/coupons", methods=["GET"])
@admin_required
def coupons_list():
    return success_response("Coupons fetched.", list_coupons())


@admin_bp.route("/coupons", methods=["POST"])
@admin_required
def coupons_create():
    try:
        return success_response("Coupon created.", create_coupon(request.get_json()), status=201)
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/coupons/<int:coupon_id>", methods=["PUT"])
@admin_required
def coupons_update(coupon_id):
    try:
        return success_response("Coupon updated.", update_coupon(coupon_id, request.get_json()))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/coupons/<int:coupon_id>/status", methods=["PATCH"])
@admin_required
def coupons_status(coupon_id):
    try:
        is_active = (request.get_json() or {}).get("is_active", True)
        return success_response("Coupon status updated.", set_coupon_status(coupon_id, is_active))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/users", methods=["GET"])
@admin_required
def users_list():
    data = list_users(
        page=request.args.get("page", 1, type=int),
        per_page=request.args.get("per_page", 20, type=int),
        search=request.args.get("search"),
    )
    return success_response("Users fetched.", data["items"], meta=data["meta"])


@admin_bp.route("/users/<int:user_id>", methods=["GET"])
@admin_required
def users_detail(user_id):
    try:
        return success_response("User fetched.", get_user(user_id))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/users/<int:user_id>/block", methods=["PATCH"])
@admin_required
def users_block(user_id):
    try:
        admin_id = int(get_jwt_identity())
        is_blocked = (request.get_json() or {}).get("is_blocked", True)
        return success_response("User block status updated.", set_user_blocked(user_id, is_blocked, admin_id))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/reviews", methods=["GET"])
@admin_required
def reviews_list():
    visible = request.args.get("visible")
    visible_filter = None
    if visible is not None:
        visible_filter = visible.lower() == "true"
    data = list_reviews(
        page=request.args.get("page", 1, type=int),
        per_page=request.args.get("per_page", 20, type=int),
        product_id=request.args.get("product_id", type=int),
        visible=visible_filter,
    )
    return success_response("Reviews fetched.", data["items"], meta=data["meta"])


@admin_bp.route("/reviews/<int:review_id>/visibility", methods=["PATCH"])
@admin_required
def reviews_visibility(review_id):
    try:
        is_visible = (request.get_json() or {}).get("is_visible", True)
        return success_response("Review visibility updated.", set_review_visibility(review_id, is_visible))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/reviews/<int:review_id>", methods=["DELETE"])
@admin_required
def reviews_delete(review_id):
    try:
        return success_response("Review deleted.", delete_review(review_id))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/contact-inquiries", methods=["GET"])
@admin_required
def inquiries_list():
    data = list_inquiries(
        page=request.args.get("page", 1, type=int),
        per_page=request.args.get("per_page", 20, type=int),
        status=request.args.get("status"),
        category=request.args.get("category"),
    )
    return success_response("Contact inquiries fetched.", data["items"], meta=data["meta"])


@admin_bp.route("/contact-inquiries/<int:inquiry_id>", methods=["GET"])
@admin_required
def inquiries_detail(inquiry_id):
    try:
        return success_response("Contact inquiry fetched.", get_inquiry(inquiry_id))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)


@admin_bp.route("/contact-inquiries/<int:inquiry_id>/status", methods=["PATCH"])
@admin_required
def inquiries_status(inquiry_id):
    try:
        status = (request.get_json() or {}).get("status")
        return success_response("Inquiry status updated.", update_inquiry_status(inquiry_id, status))
    except CommerceServiceError as err:
        return error_response(err.message, status=err.status_code)
