"""Wishlist endpoint tests."""


def test_get_wishlist_requires_auth(client):
    response = client.get("/api/v1/wishlist/")
    assert response.status_code == 401


def test_add_and_remove_wishlist(client, auth_headers, sample_product):
    add_response = client.post(
        "/api/v1/wishlist/",
        json={"product_id": sample_product},
        headers=auth_headers,
    )
    assert add_response.status_code == 201

    duplicate = client.post(
        "/api/v1/wishlist/",
        json={"product_id": sample_product},
        headers=auth_headers,
    )
    assert duplicate.status_code == 409

    item_id = add_response.get_json()["data"]["id"]
    remove_response = client.delete(
        f"/api/v1/wishlist/{item_id}",
        headers=auth_headers,
    )
    assert remove_response.status_code == 200


def test_move_to_cart(client, auth_headers, sample_product):
    add_response = client.post(
        "/api/v1/wishlist/",
        json={"product_id": sample_product},
        headers=auth_headers,
    )
    item_id = add_response.get_json()["data"]["id"]

    response = client.post(
        "/api/v1/wishlist/move-to-cart",
        json={"item_id": item_id},
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert response.get_json()["data"]["removed_from_wishlist"] is True

    cart_response = client.get("/api/v1/cart/", headers=auth_headers)
    assert len(cart_response.get_json()["data"]["items"]) == 1
