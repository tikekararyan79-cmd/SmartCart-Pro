"""Contact inquiry endpoint tests."""

CONTACT_PAYLOAD = {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "9876543210",
    "subject": "Order delay",
    "message": "My order has not arrived within the expected delivery window.",
    "category": "delivery",
}


def test_get_contact_categories(client):
    response = client.get("/api/v1/contact/categories")
    assert response.status_code == 200
    data = response.get_json()["data"]
    assert len(data) == 7
    assert data[0]["id"] == "orders"


def test_submit_contact_inquiry_success(client, app):
    response = client.post("/api/v1/contact", json=CONTACT_PAYLOAD)
    assert response.status_code == 201
    body = response.get_json()
    assert body["success"] is True
    assert body["data"]["reference"].startswith("SCP-")

    from app.models.contact_inquiry import ContactInquiry

    with app.app_context():
        inquiry = ContactInquiry.query.first()
        assert inquiry.email == "jane@example.com"
        assert inquiry.category == "delivery"


def test_submit_contact_missing_required_fields(client):
    response = client.post("/api/v1/contact", json={"name": "Jane"})
    assert response.status_code == 400


def test_submit_contact_invalid_email(client):
    response = client.post(
        "/api/v1/contact",
        json={**CONTACT_PAYLOAD, "email": "not-an-email"},
    )
    assert response.status_code == 400


def test_submit_contact_invalid_category(client):
    response = client.post(
        "/api/v1/contact",
        json={**CONTACT_PAYLOAD, "category": "invalid"},
    )
    assert response.status_code == 400


def test_submit_contact_optional_phone_omitted(client, app):
    payload = {**CONTACT_PAYLOAD}
    del payload["phone"]
    response = client.post("/api/v1/contact", json=payload)
    assert response.status_code == 201

    from app.models.contact_inquiry import ContactInquiry

    with app.app_context():
        inquiry = ContactInquiry.query.first()
        assert inquiry.phone is None
