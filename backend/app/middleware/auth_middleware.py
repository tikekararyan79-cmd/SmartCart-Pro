"""JWT authentication middleware."""

from functools import wraps

from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

from app.utils.response_helpers import error_response


def jwt_required_custom(fn):
    """Decorator for protected routes with consistent error response."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            verify_jwt_in_request()
        except Exception:
            return error_response(
                "Authentication required. Please log in.",
                status=401,
            )
        return fn(*args, **kwargs)

    return wrapper


def get_current_user_id():
    identity = get_jwt_identity()
    return int(identity) if identity else None
