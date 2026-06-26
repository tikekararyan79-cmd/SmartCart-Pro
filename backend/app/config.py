"""Application configuration."""

import os
from datetime import timedelta

from dotenv import load_dotenv

load_dotenv()

_DEV_SECRET = "dev-secret-key-change-in-production"
_DEV_JWT_SECRET = "jwt-dev-secret-change-in-production"


def get_config_name():
    """Resolve Flask config from FLASK_CONFIG or FLASK_ENV."""
    name = (os.getenv("FLASK_CONFIG") or os.getenv("FLASK_ENV") or "development").strip()
    if name not in config_by_name:
        return "development"
    return name


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", _DEV_SECRET)
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "mysql+pymysql://smartcart:smartcart123@localhost:3306/smartcart_pro",
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
        "pool_recycle": 300,
    }

    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", _DEV_JWT_SECRET)
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(
        seconds=int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES", 900))
    )
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(
        seconds=int(os.getenv("JWT_REFRESH_TOKEN_EXPIRES", 604800))
    )
    JWT_TOKEN_LOCATION = ["headers"]
    JWT_HEADER_NAME = "Authorization"
    JWT_HEADER_TYPE = "Bearer"

    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://localhost:3000"
        ).split(",")
        if origin.strip()
    ]

    UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", "uploads")
    MAX_CONTENT_LENGTH = int(os.getenv("MAX_CONTENT_LENGTH", 5242880))
    ALLOWED_EXTENSIONS = set(
        os.getenv("ALLOWED_EXTENSIONS", "jpg,jpeg,png,webp,gif").split(",")
    )

    DEV_RESET_TOKEN_DISPLAY = os.getenv("DEV_RESET_TOKEN_DISPLAY", "true").lower() == "true"
    PAYMENT_COD_ENABLED = os.getenv("PAYMENT_COD_ENABLED", "true").lower() == "true"
    PAYMENT_UPI_ENABLED = os.getenv("PAYMENT_UPI_ENABLED", "true").lower() == "true"


class DevelopmentConfig(Config):
    DEBUG = True


class ProductionConfig(Config):
    DEBUG = False
    DEV_RESET_TOKEN_DISPLAY = False


class TestingConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"


config_by_name = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": TestingConfig,
}


def validate_production_secrets(app):
    """Refuse to start in production with default dev secrets."""
    if app.config.get("TESTING") or app.config.get("DEBUG"):
        return

    issues = []
    if app.config["SECRET_KEY"] in (_DEV_SECRET, "", None):
        issues.append("SECRET_KEY must be set to a strong random value in production.")
    if app.config["JWT_SECRET_KEY"] in (_DEV_JWT_SECRET, "", None):
        issues.append("JWT_SECRET_KEY must be set to a strong random value in production.")
    if not app.config.get("SQLALCHEMY_DATABASE_URI"):
        issues.append("DATABASE_URL must be set in production.")

    if issues:
        raise RuntimeError("Production configuration error: " + " ".join(issues))
