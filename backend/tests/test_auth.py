import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

TEST_USER_EMAIL = "test_owner_auth@example.com"
TEST_USER_PASSWORD = "SecretPassword123!"


def test_register_pet_owner_success():
    """Test successful registration of a Pet Owner."""
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD,
            "role": "pet_owner",
            "first_name": "Ali",
            "last_name": "Rezaei",
            "phone": "09123456789",
            "address": "Tehran, Azadi St"
        }
    )
    # Could be 201 if created or 409 if already registered from previous run
    assert response.status_code in [201, 409]
    if response.status_code == 201:
        data = response.json()
        assert data["email"] == TEST_USER_EMAIL
        assert data["role"] == "pet_owner"
        assert data["pet_owner"]["first_name"] == "Ali"


def test_register_duplicate_email_conflict():
    """Test conflict when registering with already existing email."""
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD,
            "role": "pet_owner",
            "first_name": "Duplicate",
            "last_name": "User",
            "phone": "09000000000"
        }
    )
    assert response.status_code == 409
    assert "already exists" in response.json()["detail"]


def test_login_success():
    """Test successful login with correct email and password."""
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == TEST_USER_EMAIL


def test_login_invalid_password():
    """Test failed login with incorrect password."""
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": TEST_USER_EMAIL,
            "password": "WrongPassword999!"
        }
    )
    assert response.status_code == 401
    assert "Incorrect email or password" in response.json()["detail"]


def test_login_nonexistent_user():
    """Test failed login with nonexistent user email."""
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "nonexistent_user_999@example.com",
            "password": "AnyPassword123!"
        }
    )
    assert response.status_code == 401
    assert "Incorrect email or password" in response.json()["detail"]


def test_me_endpoint_with_valid_token():
    """Test accessing /me endpoint using a valid Bearer token."""
    login_resp = client.post(
        "/api/v1/auth/login",
        json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        }
    )
    token = login_resp.json()["access_token"]
    
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == TEST_USER_EMAIL
    assert data["is_active"] is True


def test_me_endpoint_with_invalid_token():
    """Test accessing /me with invalid or forged token."""
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid_token_xyz"}
    )
    assert response.status_code == 401
    assert "Could not validate credentials" in response.json()["detail"]
