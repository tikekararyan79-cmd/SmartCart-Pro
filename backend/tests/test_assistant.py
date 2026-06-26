"""Phase 9 Smart Assistant tests."""


def test_assistant_quick_replies(client):
    response = client.get("/api/v1/assistant/quick-replies")
    assert response.status_code == 200
    data = response.get_json()["data"]
    assert "welcome_message" in data
    assert len(data["quick_replies"]) >= 5
    labels = {item["label"] for item in data["quick_replies"]}
    assert "Order help" in labels
    assert "Contact support" in labels


def test_assistant_order_help(client, auth_headers):
    response = client.post(
        "/api/v1/assistant/message",
        json={"message": "Where is my order?"},
        headers=auth_headers,
    )
    assert response.status_code == 200
    body = response.get_json()["data"]
    assert "reply" in body
    assert body.get("intent") == "order_help"


def test_assistant_product_search(client):
    response = client.post(
        "/api/v1/assistant/message",
        json={"message": "Find test product"},
    )
    assert response.status_code == 200
    body = response.get_json()["data"]
    assert body.get("intent") == "product_search"
    assert "products" in body
