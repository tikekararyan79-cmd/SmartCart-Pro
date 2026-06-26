"""SmartCart Pro Flask application factory."""

from flask import Flask, jsonify, send_from_directory
import os

from app.config import config_by_name, get_config_name, validate_production_secrets
from app.extensions import bcrypt, cors, db, jwt, migrate


def create_app(config_name=None):
    config_name = config_name or get_config_name()
    app = Flask(__name__)
    app.config.from_object(config_by_name[config_name])

    if config_name == "production":
        validate_production_secrets(app)

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    bcrypt.init_app(app)
    cors.init_app(
        app,
        origins=app.config["CORS_ORIGINS"],
        supports_credentials=True,
    )

    from app import models as _models  # noqa: F401 — register models for migrations

    from app.middleware.error_handler import register_error_handlers

    register_error_handlers(app)

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify(
            {
                "success": False,
                "message": "Session expired. Please log in again.",
                "data": None,
            }
        ), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify(
            {
                "success": False,
                "message": "Invalid authentication token.",
                "data": None,
            }
        ), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify(
            {
                "success": False,
                "message": "Authentication required. Please log in.",
                "data": None,
            }
        ), 401

    from app.routes.auth_routes import auth_bp
    from app.routes.product_routes import product_bp
    from app.routes.category_routes import category_bp
    from app.routes.brand_routes import brand_bp
    from app.routes.cart_routes import cart_bp
    from app.routes.checkout_routes import checkout_bp
    from app.routes.order_routes import order_bp
    from app.routes.wishlist_routes import wishlist_bp
    from app.routes.review_routes import review_bp
    from app.routes.user_routes import user_bp
    from app.routes.search_routes import search_bp
    from app.routes.contact_routes import contact_bp
    from app.routes.admin_routes import admin_bp
    from app.routes.recommendation_routes import recommendation_bp
    from app.routes.assistant_routes import assistant_bp

    app.register_blueprint(auth_bp, url_prefix="/api/v1/auth")
    app.register_blueprint(product_bp, url_prefix="/api/v1/products")
    app.register_blueprint(category_bp, url_prefix="/api/v1/categories")
    app.register_blueprint(brand_bp, url_prefix="/api/v1/brands")
    app.register_blueprint(cart_bp, url_prefix="/api/v1/cart")
    app.register_blueprint(checkout_bp, url_prefix="/api/v1/checkout")
    app.register_blueprint(order_bp, url_prefix="/api/v1/orders")
    app.register_blueprint(wishlist_bp, url_prefix="/api/v1/wishlist")
    app.register_blueprint(review_bp, url_prefix="/api/v1/reviews")
    app.register_blueprint(user_bp, url_prefix="/api/v1/users")
    app.register_blueprint(search_bp, url_prefix="/api/v1/search")
    app.register_blueprint(contact_bp, url_prefix="/api/v1/contact")
    app.register_blueprint(admin_bp, url_prefix="/api/v1/admin")
    app.register_blueprint(recommendation_bp, url_prefix="/api/v1/recommendations")
    app.register_blueprint(assistant_bp, url_prefix="/api/v1/assistant")

    upload_folder = app.config["UPLOAD_FOLDER"]
    os.makedirs(upload_folder, exist_ok=True)

    @app.route("/uploads/<path:filename>")
    def uploaded_file(filename):
        return send_from_directory(upload_folder, filename)

    @app.route("/api/v1/health")
    def health_check():
        return jsonify(
            {
                "success": True,
                "message": "SmartCart Pro API is running",
                "data": {"status": "healthy", "app": "SmartCart Pro"},
            }
        )

    return app
