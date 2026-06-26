"""Authentication business logic."""

from flask import current_app
from flask_jwt_extended import create_access_token, create_refresh_token
from marshmallow import ValidationError

from app.extensions import db
from app.models.password_reset_token import PasswordResetToken
from app.models.user import User
from app.schemas.auth_schema import (
    ForgotPasswordSchema,
    LoginSchema,
    RegisterSchema,
    ResetPasswordSchema,
    UpdateProfileSchema,
)
class AuthServiceError(Exception):
    def __init__(self, message, status_code=400):
        self.message = message
        self.status_code = status_code
        super().__init__(message)


def _validate_schema(schema, data):
    try:
        return schema.load(data or {})
    except ValidationError as err:
        messages = err.messages
        first_error = next(iter(messages.values()))
        message = first_error[0] if isinstance(first_error, list) else str(first_error)
        raise AuthServiceError(message, 400) from err


def create_tokens(user):
    identity = str(user.id)
    access_token = create_access_token(identity=identity)
    refresh_token = create_refresh_token(identity=identity)
    return access_token, refresh_token


def build_auth_response(user):
    access_token, refresh_token = create_tokens(user)
    return {
        "user": user.to_dict(),
        "access_token": access_token,
        "refresh_token": refresh_token,
    }


def register_user(data):
    payload = _validate_schema(RegisterSchema(), data)

    email = payload["email"].lower().strip()
    if User.query.filter_by(email=email).first():
        raise AuthServiceError("An account with this email already exists.", 409)

    user = User(
        name=payload["name"].strip(),
        email=email,
        phone=payload.get("phone"),
    )
    user.set_password(payload["password"])
    db.session.add(user)
    db.session.commit()

    return build_auth_response(user)


def login_user(data):
    payload = _validate_schema(LoginSchema(), data)
    email = payload["email"].lower().strip()

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(payload["password"]):
        raise AuthServiceError("Invalid email or password.", 401)

    if getattr(user, "is_blocked", False):
        raise AuthServiceError("Your account has been blocked. Contact support.", 403)

    return build_auth_response(user)


def logout_user(user_id):
    return {"message": "Logged out successfully."}


def refresh_access_token(user_id):
    user = db.session.get(User, user_id)
    if not user:
        raise AuthServiceError("User not found.", 404)
    access_token = create_access_token(identity=str(user.id))
    return {"access_token": access_token}


def forgot_password(data):
    payload = _validate_schema(ForgotPasswordSchema(), data)
    email = payload["email"].lower().strip()

    user = User.query.filter_by(email=email).first()
    response = {
        "message": "If an account exists with this email, a reset link has been sent.",
    }

    if not user:
        return response

    PasswordResetToken.query.filter_by(user_id=user.id, is_used=False).update(
        {"is_used": True}
    )

    reset_token, plain_token = PasswordResetToken.create_for_user(user.id)
    db.session.commit()

    if current_app.config.get("DEV_RESET_TOKEN_DISPLAY"):
        response["reset_token"] = plain_token
        response["expires_at"] = reset_token.expires_at.isoformat()

    return response


def reset_password(data):
    payload = _validate_schema(ResetPasswordSchema(), data)
    reset_token = PasswordResetToken.find_valid_token(payload["token"])

    if not reset_token:
        raise AuthServiceError("Invalid or expired reset token.", 400)

    user = db.session.get(User, reset_token.user_id)
    if not user:
        raise AuthServiceError("User not found.", 404)

    user.set_password(payload["password"])
    reset_token.mark_used()
    db.session.commit()

    return {"message": "Password reset successfully. You can now log in."}


def get_user_profile(user_id):
    user = db.session.get(User, user_id)
    if not user:
        raise AuthServiceError("User not found.", 404)
    return user.to_dict()


def update_user_profile(user_id, data):
    payload = _validate_schema(UpdateProfileSchema(), data)
    user = db.session.get(User, user_id)
    if not user:
        raise AuthServiceError("User not found.", 404)

    if "name" in payload and payload["name"] is not None:
        user.name = payload["name"].strip()

    if "phone" in payload:
        user.phone = payload["phone"]

    db.session.commit()
    return user.to_dict()
