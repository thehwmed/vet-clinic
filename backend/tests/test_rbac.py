import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

ADMIN_EMAIL = "admin_rbac@vetclinic.com"
VET_EMAIL = "vet_rbac@vetclinic.com"
OWNER_EMAIL = "owner_rbac@vetclinic.com"
PASSWORD = "Password123!"


@pytest.fixture(scope="module")
def tokens():
    """Register one user of each role and obtain their JWT tokens."""
    # 1. Admin
    client.post(
        "/api/v1/auth/register",
        json={
            "email": ADMIN_EMAIL,
            "password": PASSWORD,
            "role": "admin",
            "first_name": "Admin",
            "last_name": "Manager",
            "phone": "09121111111"
        }
    )
    admin_login = client.post("/api/v1/auth/login", json={"email": ADMIN_EMAIL, "password": PASSWORD})
    admin_token = admin_login.json()["access_token"]

    # 2. Veterinarian
    client.post(
        "/api/v1/auth/register",
        json={
            "email": VET_EMAIL,
            "password": PASSWORD,
            "role": "veterinarian",
            "first_name": "Dr. Sarah",
            "last_name": "Ahmadi",
            "phone": "09122222222",
            "specialty": "Small Animals Surgery",
            "license_number": "VET-RBAC-99"
        }
    )
    vet_login = client.post("/api/v1/auth/login", json={"email": VET_EMAIL, "password": PASSWORD})
    vet_token = vet_login.json()["access_token"]

    # 3. Pet Owner
    client.post(
        "/api/v1/auth/register",
        json={
            "email": OWNER_EMAIL,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Kaveh",
            "last_name": "Rad",
            "phone": "09123333333"
        }
    )
    owner_login = client.post("/api/v1/auth/login", json={"email": OWNER_EMAIL, "password": PASSWORD})
    owner_token = owner_login.json()["access_token"]

    return {
        "admin": admin_token,
        "vet": vet_token,
        "owner": owner_token
    }


def test_unauthenticated_access():
    """Requests without token must be rejected with 401 Unauthorized."""
    resp = client.get("/api/v1/rbac/admin-only")
    assert resp.status_code == 401


def test_admin_access_allowed(tokens):
    """Admin can access admin-only endpoint."""
    resp = client.get(
        "/api/v1/rbac/admin-only",
        headers={"Authorization": f"Bearer {tokens['admin']}"}
    )
    assert resp.status_code == 200
    assert resp.json()["role"] == "admin"


def test_pet_owner_forbidden_from_admin(tokens):
    """Pet Owner cannot access admin-only endpoint (403 Forbidden)."""
    resp = client.get(
        "/api/v1/rbac/admin-only",
        headers={"Authorization": f"Bearer {tokens['owner']}"}
    )
    assert resp.status_code == 403
    assert "Operation not permitted" in resp.json()["detail"]


def test_vet_forbidden_from_admin(tokens):
    """Veterinarian cannot access admin-only endpoint (403 Forbidden)."""
    resp = client.get(
        "/api/v1/rbac/admin-only",
        headers={"Authorization": f"Bearer {tokens['vet']}"}
    )
    assert resp.status_code == 403


def test_vet_access_allowed(tokens):
    """Veterinarian can access vet-only endpoint."""
    resp = client.get(
        "/api/v1/rbac/vet-only",
        headers={"Authorization": f"Bearer {tokens['vet']}"}
    )
    assert resp.status_code == 200
    assert resp.json()["role"] == "veterinarian"


def test_pet_owner_forbidden_from_vet(tokens):
    """Pet Owner cannot access vet-only endpoint (403 Forbidden)."""
    resp = client.get(
        "/api/v1/rbac/vet-only",
        headers={"Authorization": f"Bearer {tokens['owner']}"}
    )
    assert resp.status_code == 403


def test_owner_access_allowed(tokens):
    """Pet Owner can access owner-only endpoint."""
    resp = client.get(
        "/api/v1/rbac/owner-only",
        headers={"Authorization": f"Bearer {tokens['owner']}"}
    )
    assert resp.status_code == 200
    assert resp.json()["role"] == "pet_owner"


def test_vet_or_admin_endpoint(tokens):
    """Both Vet and Admin can access, but Owner is rejected."""
    # Vet allowed
    resp_vet = client.get(
        "/api/v1/rbac/vet-or-admin",
        headers={"Authorization": f"Bearer {tokens['vet']}"}
    )
    assert resp_vet.status_code == 200

    # Admin allowed
    resp_admin = client.get(
        "/api/v1/rbac/vet-or-admin",
        headers={"Authorization": f"Bearer {tokens['admin']}"}
    )
    assert resp_admin.status_code == 200

    # Owner forbidden
    resp_owner = client.get(
        "/api/v1/rbac/vet-or-admin",
        headers={"Authorization": f"Bearer {tokens['owner']}"}
    )
    assert resp_owner.status_code == 403
