"""Product endpoint tests."""


def test_list_products(client):
    response = client.get("/api/v1/products/")
    assert response.status_code == 200
    data = response.get_json()
    assert data["success"] is True


def test_categories(client):
    response = client.get("/api/v1/categories/")
    assert response.status_code == 200


def test_brands(client):
    response = client.get("/api/v1/brands/")
    assert response.status_code == 200


def test_search(client):
    response = client.get("/api/v1/search/?q=phone")
    assert response.status_code == 200


def test_search_suggestions(client):
    response = client.get("/api/v1/search/suggestions?q=sa")
    assert response.status_code == 200
