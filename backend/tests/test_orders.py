"""Order endpoint tests."""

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


def _place_order(client, auth_headers, product_id):
    address_response = client.post(
        "/api/v1/users/addresses",
        json=ADDRESS_PAYLOAD,
        headers=auth_headers,
    )
    address_id = address_response.get_json()["data"]["id"]
    client.post(
        "/api/v1/cart/",
        json={"product_id": product_id, "quantity": 1},
        headers=auth_headers,
    )
    response = client.post(
        "/api/v1/checkout/place-order",
        json={
            "source": "cart",
            "address_id": address_id,
            "payment_method": "cod",
        },
        headers=auth_headers,
    )
    return response.get_json()["data"]


def test_list_and_detail_order(client, auth_headers, sample_product):
    order = _place_order(client, auth_headers, sample_product)

    list_response = client.get("/api/v1/orders/", headers=auth_headers)
    assert list_response.status_code == 200
    assert len(list_response.get_json()["data"]) == 1

    detail_response = client.get(
        f"/api/v1/orders/{order['id']}",
        headers=auth_headers,
    )
    assert detail_response.status_code == 200
    detail = detail_response.get_json()["data"]
    assert detail["timeline"]
    assert len(detail["items"]) == 1


def test_cancel_order(client, auth_headers, sample_product):
    order = _place_order(client, auth_headers, sample_product)

    cancel_response = client.post(
        f"/api/v1/orders/{order['id']}/cancel",
        headers=auth_headers,
    )
    assert cancel_response.status_code == 200
    assert cancel_response.get_json()["data"]["status"] == "cancelled"


def test_buy_again(client, auth_headers, sample_product):
    order = _place_order(client, auth_headers, sample_product)

    response = client.post(
        f"/api/v1/orders/{order['id']}/buy-again",
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert len(response.get_json()["data"]["added_items"]) == 1


def test_invoice_placeholder(client, auth_headers, sample_product):
    order = _place_order(client, auth_headers, sample_product)

    response = client.get(
        f"/api/v1/orders/{order['id']}/invoice",
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert response.get_json()["data"]["available"] is True
    assert response.get_json()["data"]["invoice_number"] == order["order_number"]
