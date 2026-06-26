"""Global error handlers."""

from flask import jsonify
from werkzeug.exceptions import HTTPException
from flask_jwt_extended.exceptions import (
    FreshTokenRequired,
    InvalidHeaderError,
    JWTDecodeError,
    NoAuthorizationError,
    RevokedTokenError,
)


def register_error_handlers(app):
    @app.errorhandler(NoAuthorizationError)
    def handle_no_auth(error):
        return jsonify(
            {
                "success": False,
                "message": "Authentication required. Please log in.",
                "data": None,
            }
        ), 401

    @app.errorhandler(JWTDecodeError)
    @app.errorhandler(InvalidHeaderError)
    @app.errorhandler(RevokedTokenError)
    @app.errorhandler(FreshTokenRequired)
    def handle_jwt_errors(error):
        return jsonify(
            {
                "success": False,
                "message": "Invalid or expired authentication token.",
                "data": None,
            }
        ), 401

    @app.errorhandler(HTTPException)
    def handle_http_exception(error):
        return jsonify(
            {
                "success": False,
                "message": error.description or "An error occurred",
                "data": None,
            }
        ), error.code

    @app.errorhandler(404)
    def handle_not_found(error):
        return jsonify(
            {
                "success": False,
                "message": "The requested resource was not found",
                "data": None,
            }
        ), 404

    @app.errorhandler(500)
    def handle_internal_error(error):
        return jsonify(
            {
                "success": False,
                "message": "Internal server error. Please try again later.",
                "data": None,
            }
        ), 500

    @app.errorhandler(Exception)
    def handle_unexpected_error(error):
        if app.debug:
            return jsonify(
                {
                    "success": False,
                    "message": str(error),
                    "data": None,
                }
            ), 500
        return jsonify(
            {
                "success": False,
                "message": "Something went wrong. Please try again later.",
                "data": None,
            }
        ), 500
