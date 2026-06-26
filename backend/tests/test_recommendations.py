"""Phase 9 recommendation engine tests."""


def test_home_recommendations_guest(client, sample_product):
    response = client.get("/api/v1/recommendations/home")
    assert response.status_code == 200
    data = response.get_json()["data"]
    assert "for_you" in data
    assert "trending" in data
    assert "deals" in data
    if data["trending"]:
        assert "reason" in data["trending"][0]
        assert "product" in data["trending"][0]


def test_similar_products_with_reason(client, sample_product):
    response = client.get(
        "/api/v1/recommendations/similar",
        query_string={"slug": "test-product"},
    )
    assert response.status_code == 200
    items = response.get_json()["data"]
    assert isinstance(items, list)


def test_no_results_recommendations(client):
    response = client.get(
        "/api/v1/recommendations/no-results",
        query_string={"q": "zzzznotfound999"},
    )
    assert response.status_code == 200
    assert isinstance(response.get_json()["data"], list)
