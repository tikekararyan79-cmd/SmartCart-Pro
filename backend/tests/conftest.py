"""Pytest configuration and fixtures."""

import pytest

from datetime import datetime, timezone

from app import create_app
from app.extensions import db
from app.models.brand import Brand
from app.models.category import Category
from app.models.coupon import Coupon
from app.models.product import Product
import app.models  # noqa: F401
from seed.coupons_data import COUPONS


@pytest.fixture
def app():
    app = create_app("testing")
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


def register_and_login(client, email="shopper@example.com", password="Test@1234"):
    client.post(
        "/api/v1/auth/register",
        json={
            "name": "Shopper User",
            "email": email,
            "phone": "9876543210",
            "password": password,
        },
    )
    response = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password},
    )
    token = response.get_json()["data"]["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def auth_headers(client):
    return register_and_login(client)


@pytest.fixture
def sample_product(app):
    with app.app_context():
        category = Category(
            name="Test Category",
            slug="test-category",
            is_active=True,
            created_at=datetime.now(timezone.utc),
        )
        brand = Brand(
            name="Test Brand",
            slug="test-brand",
            is_active=True,
            created_at=datetime.now(timezone.utc),
        )
        db.session.add(category)
        db.session.add(brand)
        db.session.flush()

        product = Product(
            name="Test Product",
            slug="test-product",
            description="Test description",
            short_description="Short desc",
            price=999,
            original_price=1299,
            stock=10,
            is_active=True,
            category_id=category.id,
            brand_id=brand.id,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
        )
        db.session.add(product)

        for coupon_data in COUPONS:
            db.session.add(
                Coupon(
                    code=coupon_data["code"],
                    description=coupon_data["description"],
                    discount_type=coupon_data["discount_type"],
                    discount_value=coupon_data["discount_value"],
                    min_order_amount=coupon_data["min_order_amount"],
                    max_discount=coupon_data.get("max_discount"),
                    usage_limit=coupon_data.get("usage_limit"),
                    used_count=0,
                    is_active=True,
                )
            )

        db.session.commit()
        return product.id
