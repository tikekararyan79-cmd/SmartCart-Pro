"""Password reset token model."""

import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from app.extensions import db


class PasswordResetToken(db.Model):
    __tablename__ = "password_reset_tokens"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    token_hash = db.Column(db.String(64), nullable=False, unique=True, index=True)
    expires_at = db.Column(db.DateTime, nullable=False)
    is_used = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(
        db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False
    )

    user = db.relationship("User", backref=db.backref("reset_tokens", lazy="dynamic"))

    @staticmethod
    def generate_token():
        return secrets.token_urlsafe(32)

    @staticmethod
    def hash_token(token):
        return hashlib.sha256(token.encode("utf-8")).hexdigest()

    @classmethod
    def create_for_user(cls, user_id, hours_valid=1):
        plain_token = cls.generate_token()
        token_hash = cls.hash_token(plain_token)
        expires_at = datetime.now(timezone.utc) + timedelta(hours=hours_valid)

        reset_token = cls(
            user_id=user_id,
            token_hash=token_hash,
            expires_at=expires_at,
        )
        db.session.add(reset_token)
        return reset_token, plain_token

    @classmethod
    def find_valid_token(cls, plain_token):
        token_hash = cls.hash_token(plain_token)
        reset_token = cls.query.filter_by(token_hash=token_hash, is_used=False).first()
        if not reset_token:
            return None

        expires_at = reset_token.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)

        if expires_at < datetime.now(timezone.utc):
            return None
        return reset_token

    def mark_used(self):
        self.is_used = True
