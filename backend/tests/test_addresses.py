"""Address endpoint tests."""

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


def test_create_and_list_addresses(client, auth_headers):
    create_response = client.post(
        "/api/v1/users/addresses",
        json=ADDRESS_PAYLOAD,
        headers=auth_headers,
    )
    assert create_response.status_code == 201
    assert create_response.get_json()["data"]["is_default"] is True

    list_response = client.get("/api/v1/users/addresses", headers=auth_headers)
    assert list_response.status_code == 200
    assert len(list_response.get_json()["data"]) == 1


def test_update_and_delete_address(client, auth_headers):
    create_response = client.post(
        "/api/v1/users/addresses",
        json=ADDRESS_PAYLOAD,
        headers=auth_headers,
    )
    address_id = create_response.get_json()["data"]["id"]

    update_response = client.put(
        f"/api/v1/users/addresses/{address_id}",
        json={**ADDRESS_PAYLOAD, "city": "Pune"},
        headers=auth_headers,
    )
    assert update_response.status_code == 200
    assert update_response.get_json()["data"]["city"] == "Pune"

    delete_response = client.delete(
        f"/api/v1/users/addresses/{address_id}",
        headers=auth_headers,
    )
    assert delete_response.status_code == 200
