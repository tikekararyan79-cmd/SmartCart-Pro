"""Review endpoint tests."""

from app.extensions import db
from app.models.order import Order


def _place_delivered_order(client, auth_headers, product_id):
    address_response = client.post(
        "/api/v1/users/addresses",
        json={
            "full_name": "Test User",
            "phone": "9876543210",
            "address_line1": "123 Street",
            "city": "Mumbai",
            "state": "Maharashtra",
            "pincode": "400001",
            "address_type": "home",
        },
        headers=auth_headers,
    )
    address_id = address_response.get_json()["data"]["id"]
    client.post(
        "/api/v1/cart/",
        json={"product_id": product_id, "quantity": 1},
        headers=auth_headers,
    )
    order_response = client.post(
        "/api/v1/checkout/place-order",
        json={
            "source": "cart",
            "address_id": address_id,
            "payment_method": "cod",
        },
        headers=auth_headers,
    )
    order_id = order_response.get_json()["data"]["id"]
    order = db.session.get(Order, order_id)
    order.status = "delivered"
    db.session.commit()
    return order_id


def test_create_review_requires_auth(client, sample_product):
    response = client.post(
        f"/api/v1/reviews/product/{sample_product}",
        json={"rating": 5, "title": "Great", "comment": "Loved it"},
    )
    assert response.status_code == 401


def test_create_review_requires_delivered_order(client, auth_headers, sample_product):
    response = client.post(
        f"/api/v1/reviews/product/{sample_product}",
        json={"rating": 5, "title": "Great", "comment": "Loved it"},
        headers=auth_headers,
    )
    assert response.status_code == 403


def test_create_and_list_review(client, auth_headers, sample_product):
    _place_delivered_order(client, auth_headers, sample_product)

    create_response = client.post(
        f"/api/v1/reviews/product/{sample_product}",
        json={"rating": 5, "title": "Excellent", "comment": "Worth buying"},
        headers=auth_headers,
    )
    assert create_response.status_code == 201

    duplicate = client.post(
        f"/api/v1/reviews/product/{sample_product}",
        json={"rating": 4, "title": "Again"},
        headers=auth_headers,
    )
    assert duplicate.status_code == 409

    list_response = client.get(f"/api/v1/reviews/product/{sample_product}")
    assert list_response.status_code == 200
    assert len(list_response.get_json()["data"]) == 1


def test_review_eligibility(client, auth_headers, sample_product):
    before = client.get(
        f"/api/v1/reviews/product/{sample_product}/eligibility",
        headers=auth_headers,
    )
    assert before.get_json()["data"]["can_review"] is False

    _place_delivered_order(client, auth_headers, sample_product)

    after = client.get(
        f"/api/v1/reviews/product/{sample_product}/eligibility",
        headers=auth_headers,
    )
    assert after.get_json()["data"]["can_review"] is True
