"""Seed default admin user."""

import os

from app import create_app
from app.extensions import db
from app.models.user import User


def seed_admin():
    app = create_app(os.getenv("FLASK_ENV", "development"))
    email = os.getenv("ADMIN_EMAIL", "admin@smartcart.pro").lower().strip()
    password = os.getenv("ADMIN_PASSWORD", "Admin@1234")
    name = os.getenv("ADMIN_NAME", "SmartCart Admin")

    with app.app_context():
        user = User.query.filter_by(email=email).first()
        if user:
            user.role = "admin"
            user.is_blocked = False
            user.set_password(password)
            print(f"Admin user updated: {email}")
        else:
            user = User(name=name, email=email, role="admin", is_blocked=False)
            user.set_password(password)
            db.session.add(user)
            print(f"Admin user created: {email}")
        db.session.commit()


if __name__ == "__main__":
    seed_admin()
