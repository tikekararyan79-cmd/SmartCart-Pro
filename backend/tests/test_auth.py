"""Auth endpoint tests."""

def register_user(client, email="test@example.com", password="Test@1234"):
    return client.post(
        "/api/v1/auth/register",
        json={
            "name": "Test User",
            "email": email,
            "phone": "9876543210",
            "password": password,
        },
    )


def test_register_success(client):
    response = register_user(client)
    assert response.status_code == 201
    data = response.get_json()
    assert data["success"] is True
    assert data["data"]["user"]["email"] == "test@example.com"
    assert "access_token" in data["data"]
    assert "refresh_token" in data["data"]


def test_register_duplicate_email(client):
    register_user(client)
    response = register_user(client)
    assert response.status_code == 409
    assert response.get_json()["success"] is False


def test_login_success(client):
    register_user(client)
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "test@example.com", "password": "Test@1234"},
    )
    assert response.status_code == 200
    data = response.get_json()
    assert data["success"] is True
    assert "access_token" in data["data"]


def test_login_invalid_credentials(client):
    register_user(client)
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "test@example.com", "password": "WrongPassword"},
    )
    assert response.status_code == 401


def test_profile_requires_auth(client):
    response = client.get("/api/v1/users/profile")
    assert response.status_code == 401


def test_profile_success(client):
    register_response = register_user(client)
    token = register_response.get_json()["data"]["access_token"]
    response = client.get(
        "/api/v1/users/profile",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert response.get_json()["data"]["email"] == "test@example.com"


def test_forgot_password_dev_token(client):
    register_user(client)
    response = client.post(
        "/api/v1/auth/forgot-password",
        json={"email": "test@example.com"},
    )
    assert response.status_code == 200
    data = response.get_json()
    assert "reset_token" in data["data"]


def test_reset_password(client):
    register_user(client)
    forgot_response = client.post(
        "/api/v1/auth/forgot-password",
        json={"email": "test@example.com"},
    )
    reset_token = forgot_response.get_json()["data"]["reset_token"]
    response = client.post(
        "/api/v1/auth/reset-password",
        json={"token": reset_token, "password": "NewPass@123"},
    )
    assert response.status_code == 200

    login_response = client.post(
        "/api/v1/auth/login",
        json={"email": "test@example.com", "password": "NewPass@123"},
    )
    assert login_response.status_code == 200


def test_refresh_token(client):
    register_response = register_user(client)
    refresh_token = register_response.get_json()["data"]["refresh_token"]
    response = client.post(
        "/api/v1/auth/refresh-token",
        headers={"Authorization": f"Bearer {refresh_token}"},
    )
    assert response.status_code == 200
    assert "access_token" in response.get_json()["data"]
