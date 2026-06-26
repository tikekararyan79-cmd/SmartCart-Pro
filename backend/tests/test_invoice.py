"""Invoice endpoint tests."""

ADDRESS_PAYLOAD = {
    "full_name": "Test User",
    "phone": "9876543210",
    "address_line1": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "address_type": "home",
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


def test_invoice_contains_order_details(client, auth_headers, sample_product):
    order = _place_order(client, auth_headers, sample_product)

    response = client.get(
        f"/api/v1/orders/{order['id']}/invoice",
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.get_json()["data"]
    assert data["available"] is True
    assert data["invoice_number"] == order["order_number"]
    assert len(data["items"]) == 1
    assert data["summary"]["grand_total"] == order["grand_total"]
    assert data["payment_status"] == "cod_pending"
