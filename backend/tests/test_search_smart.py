"""Phase 9 smart search tests."""

def test_search_suggestions_includes_popular(client):
    response = client.get("/api/v1/search/suggestions", query_string={"q": "he"})
    assert response.status_code == 200
    data = response.get_json()["data"]
    assert "suggestions" in data
    assert "popular" in data
    assert "trending" in data


def test_popular_and_trending_searches(client):
    popular = client.get("/api/v1/search/popular")
    assert popular.status_code == 200
    assert isinstance(popular.get_json()["data"], list)

    trending = client.get("/api/v1/search/trending")
    assert trending.status_code == 200
    assert isinstance(trending.get_json()["data"], list)


def test_record_search_history(client, auth_headers):
    response = client.post(
        "/api/v1/search/history",
        json={"query": "headphones test"},
        headers=auth_headers,
    )
    assert response.status_code == 201

    history = client.get("/api/v1/search/history", headers=auth_headers)
    assert history.status_code == 200
    queries = [item["query"] for item in history.get_json()["data"]]
    assert "headphones test" in queries
