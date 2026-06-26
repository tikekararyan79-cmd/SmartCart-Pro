"""Admin API tests."""

import json

from app.models.user import User


def create_admin(client, app, email="admin@smartcart.pro", password="Admin@1234"):
    with app.app_context():
        user = User(name="Admin", email=email, role="admin", is_blocked=False)
        user.set_password(password)
        from app.extensions import db

        db.session.add(user)
        db.session.commit()
    response = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password},
    )
    token = response.get_json()["data"]["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_admin_dashboard_requires_admin(client, auth_headers):
    response = client.get("/api/v1/admin/dashboard", headers=auth_headers)
    assert response.status_code == 403


def test_admin_dashboard_success(client, app):
    headers = create_admin(client, app)
    response = client.get("/api/v1/admin/dashboard", headers=headers)
    assert response.status_code == 200
    data = response.get_json()["data"]
    assert "stats" in data
    assert "daily_sales" in data
    assert "top_products" in data


def test_admin_global_search(client, app, sample_product):
    headers = create_admin(client, app)
    response = client.get("/api/v1/admin/search?q=Test", headers=headers)
    assert response.status_code == 200
    assert "products" in response.get_json()["data"]


def test_admin_create_category(client, app):
    headers = create_admin(client, app)
    response = client.post(
        "/api/v1/admin/categories",
        headers=headers,
        json={"name": "Admin Category", "description": "Test"},
    )
    assert response.status_code == 201


def test_admin_create_product(client, app, sample_product):
    headers = create_admin(client, app)
    from app.models.category import Category
    from app.models.brand import Brand

    with app.app_context():
        category = Category.query.first()
        brand = Brand.query.first()

    response = client.post(
        "/api/v1/admin/products",
        headers=headers,
        json={
            "name": "Admin Product",
            "price": 499,
            "original_price": 699,
            "stock": 15,
            "category_id": category.id,
            "brand_id": brand.id,
            "images": [{"image_url": "https://example.com/img.jpg", "is_primary": True}],
        },
    )
    assert response.status_code == 201


def test_admin_update_stock(client, app, sample_product):
    headers = create_admin(client, app)
    response = client.patch(
        f"/api/v1/admin/products/{sample_product}/stock",
        headers=headers,
        json={"stock": 5, "reason": "Inventory check"},
    )
    assert response.status_code == 200
    assert response.get_json()["data"]["product"]["stock"] == 5


def test_admin_list_orders(client, app):
    headers = create_admin(client, app)
    response = client.get("/api/v1/admin/orders", headers=headers)
    assert response.status_code == 200


def test_admin_create_coupon(client, app):
    headers = create_admin(client, app)
    response = client.post(
        "/api/v1/admin/coupons",
        headers=headers,
        json={
            "code": "ADMIN20",
            "discount_type": "percent",
            "discount_value": 20,
            "min_order_amount": 100,
        },
    )
    assert response.status_code == 201


def test_admin_block_user(client, app, auth_headers):
    headers = create_admin(client, app)
    profile = client.get("/api/v1/users/profile", headers=auth_headers)
    user_id = profile.get_json()["data"]["id"]
    response = client.patch(
        f"/api/v1/admin/users/{user_id}/block",
        headers=headers,
        json={"is_blocked": True},
    )
    assert response.status_code == 200


def test_admin_export_orders_csv(client, app):
    headers = create_admin(client, app)
    response = client.get("/api/v1/admin/export/orders", headers=headers)
    assert response.status_code == 200
    assert "text/csv" in response.content_type


def test_admin_contact_inquiries(client, app):
    headers = create_admin(client, app)
    client.post(
        "/api/v1/contact",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "subject": "Help",
            "message": "Need help with my order please",
            "category": "orders",
        },
    )
    response = client.get("/api/v1/admin/contact-inquiries", headers=headers)
    assert response.status_code == 200
    assert len(response.get_json()["data"]) >= 1
