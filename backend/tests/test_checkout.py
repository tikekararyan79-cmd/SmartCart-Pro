"""Checkout endpoint tests."""

ADDRESS_PAYLOAD = {
    "full_name": "Test User",
    "phone": "9876543210",
    "address_line1": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "address_type": "home",
    "is_default": True,
}


def _create_address(client, auth_headers):
    response = client.post(
        "/api/v1/users/addresses",
        json=ADDRESS_PAYLOAD,
        headers=auth_headers,
    )
    return response.get_json()["data"]["id"]


def test_validate_and_place_order_from_cart(client, auth_headers, sample_product):
    address_id = _create_address(client, auth_headers)
    client.post(
        "/api/v1/cart/",
        json={"product_id": sample_product, "quantity": 1},
        headers=auth_headers,
    )

    validate_response = client.post(
        "/api/v1/checkout/validate",
        json={
            "source": "cart",
            "address_id": address_id,
            "payment_method": "cod",
        },
        headers=auth_headers,
    )
    assert validate_response.status_code == 200
    assert validate_response.get_json()["data"]["valid"] is True

    order_response = client.post(
        "/api/v1/checkout/place-order",
        json={
            "source": "cart",
            "address_id": address_id,
            "payment_method": "cod",
            "coupon_code": "SAVE10",
        },
        headers=auth_headers,
    )
    assert order_response.status_code == 201
    order = order_response.get_json()["data"]
    assert order["status"] == "placed"
    assert order["payment_method"] == "cod"

    cart_response = client.get("/api/v1/cart/", headers=auth_headers)
    assert cart_response.get_json()["data"]["items"] == []


def test_buy_now_checkout(client, auth_headers, sample_product):
    address_id = _create_address(client, auth_headers)

    response = client.post(
        "/api/v1/checkout/place-order",
        json={
            "source": "buy_now",
            "address_id": address_id,
            "payment_method": "upi",
            "items": [{"product_id": sample_product, "quantity": 1}],
        },
        headers=auth_headers,
    )
    assert response.status_code == 201
    assert response.get_json()["data"]["payment_method"] == "upi"
