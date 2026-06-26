"""Admin authorization middleware."""

from functools import wraps

from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

from app.models.user import User
from app.utils.response_helpers import error_response


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            verify_jwt_in_request()
        except Exception:
            return error_response("Authentication required. Please log in.", status=401)

        user_id = get_jwt_identity()
        if not user_id:
            return error_response("Authentication required. Please log in.", status=401)

        user = User.query.get(int(user_id))
        if not user or user.role != "admin":
            return error_response("Admin access required.", status=403)
        if getattr(user, "is_blocked", False):
            return error_response("Your admin account has been blocked.", status=403)

        return fn(*args, **kwargs)

    return wrapper


def get_current_admin():
    identity = get_jwt_identity()
    if not identity:
        return None
    user = User.query.get(int(identity))
    if user and user.role == "admin" and not getattr(user, "is_blocked", False):
        return user
    return None
