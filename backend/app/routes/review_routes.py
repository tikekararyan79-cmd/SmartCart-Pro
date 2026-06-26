"""Review routes."""

from flask import Blueprint, jsonify

review_bp = Blueprint("reviews", __name__)


@review_bp.route("/product/<int:product_id>", methods=["GET"])
def product_reviews(product_id):
    return jsonify(
        {
            "success": True,
            "message": f"Reviews for product {product_id} — Phase 2",
            "data": [],
        }
    )


@review_bp.route("/product/<int:product_id>", methods=["POST"])
def add_review(product_id):
    return jsonify(
        {
            "success": False,
            "message": f"Add review for product {product_id} — Phase 2",
            "data": None,
        }
    ), 501
