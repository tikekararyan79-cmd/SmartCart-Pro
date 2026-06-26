"""Cart endpoint tests."""


def test_get_cart_requires_auth(client):
    response = client.get("/api/v1/cart/")
    assert response.status_code == 401


def test_add_and_get_cart(client, auth_headers, sample_product):
    response = client.post(
        "/api/v1/cart/",
        json={"product_id": sample_product, "quantity": 2},
        headers=auth_headers,
    )
    assert response.status_code == 201
    data = response.get_json()
    assert data["success"] is True
    assert data["data"]["quantity"] == 2

    cart_response = client.get("/api/v1/cart/", headers=auth_headers)
    assert cart_response.status_code == 200
    cart_data = cart_response.get_json()["data"]
    assert len(cart_data["items"]) == 1
    assert cart_data["summary"]["item_count"] == 2


def test_add_duplicate_merges_quantity(client, auth_headers, sample_product):
    client.post(
        "/api/v1/cart/",
        json={"product_id": sample_product, "quantity": 1},
        headers=auth_headers,
    )
    response = client.post(
        "/api/v1/cart/",
        json={"product_id": sample_product, "quantity": 2},
        headers=auth_headers,
    )
    assert response.status_code == 201
    assert response.get_json()["data"]["quantity"] == 3


def test_update_cart_item(client, auth_headers, sample_product):
    add_response = client.post(
        "/api/v1/cart/",
        json={"product_id": sample_product, "quantity": 1},
        headers=auth_headers,
    )
    item_id = add_response.get_json()["data"]["id"]

    response = client.put(
        f"/api/v1/cart/{item_id}",
        json={"quantity": 4},
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert response.get_json()["data"]["quantity"] == 4


def test_remove_cart_item(client, auth_headers, sample_product):
    add_response = client.post(
        "/api/v1/cart/",
        json={"product_id": sample_product, "quantity": 1},
        headers=auth_headers,
    )
    item_id = add_response.get_json()["data"]["id"]

    response = client.delete(f"/api/v1/cart/{item_id}", headers=auth_headers)
    assert response.status_code == 200
    assert response.get_json()["data"]["items"] == []


def test_apply_coupon(client, auth_headers, sample_product):
    client.post(
        "/api/v1/cart/",
        json={"product_id": sample_product, "quantity": 1},
        headers=auth_headers,
    )
    response = client.post(
        "/api/v1/cart/apply-coupon",
        json={"code": "SAVE10"},
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert response.get_json()["data"]["discount"] > 0
