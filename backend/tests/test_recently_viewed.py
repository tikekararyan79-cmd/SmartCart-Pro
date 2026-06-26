"""Phase 9 recently viewed tests."""

from app.models.product import Product
from app.models.recently_viewed import RecentlyViewed


def test_track_and_list_recently_viewed(client, auth_headers, sample_product):
    response = client.post(
        "/api/v1/users/recently-viewed",
        json={"product_id": sample_product},
        headers=auth_headers,
    )
    assert response.status_code == 200

    listed = client.get("/api/v1/users/recently-viewed", headers=auth_headers)
    assert listed.status_code == 200
    data = listed.get_json()["data"]
    assert len(data) >= 1
    assert data[0]["product"]["slug"] == "test-product"
    assert "reason" in data[0]


def test_cleanup_inactive_product(client, auth_headers, app, sample_product):
    with app.app_context():
        product = Product.query.get(sample_product)
        login = client.post(
            "/api/v1/auth/login",
            json={"email": "shopper@example.com", "password": "Test@1234"},
        )
        user_id = int(login.get_json()["data"]["user"]["id"])
        RecentlyViewed.query.filter_by(user_id=user_id, product_id=product.id).delete()
        from app.extensions import db

        db.session.add(RecentlyViewed(user_id=user_id, product_id=product.id))
        db.session.commit()
        product.is_active = False
        db.session.commit()

    response = client.get("/api/v1/users/recently-viewed", headers=auth_headers)
    assert response.status_code == 200
    slugs = [item["product"]["slug"] for item in response.get_json()["data"]]
    assert "test-product" not in slugs
