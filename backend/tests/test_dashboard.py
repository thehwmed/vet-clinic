import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

ADMIN_EMAIL = "admin_dash_phase15@vetclinic.com"
VET_EMAIL = "vet_dash_phase15@vetclinic.com"
OWNER_EMAIL = "owner_dash_phase15@vetclinic.com"
PASSWORD = "Password123!"


@pytest.fixture(scope="module")
def setup_dash_data():
    # 1. Admin
    client.post(
        "/api/v1/auth/register",
        json={"email": ADMIN_EMAIL, "password": PASSWORD, "role": "admin", "first_name": "Boss", "last_name": "Admin", "phone": "09121114400"}
    )
    admin_tok = client.post("/api/v1/auth/login", json={"email": ADMIN_EMAIL, "password": PASSWORD}).json()["access_token"]

    # 2. Vet
    client.post(
        "/api/v1/auth/register",
        json={
            "email": VET_EMAIL,
            "password": PASSWORD,
            "role": "veterinarian",
            "first_name": "Dr. Dariush",
            "last_name": "Rad",
            "phone": "09121115500",
            "specialty": "Surgery",
            "license_number": "VET-DASH-15"
        }
    )
    vet_tok = client.post("/api/v1/auth/login", json={"email": VET_EMAIL, "password": PASSWORD}).json()["access_token"]

    # 3. Owner
    client.post(
        "/api/v1/auth/register",
        json={
            "email": OWNER_EMAIL,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Anahita",
            "last_name": "Nemati",
            "phone": "09121116600"
        }
    )
    owner_tok = client.post("/api/v1/auth/login", json={"email": OWNER_EMAIL, "password": PASSWORD}).json()["access_token"]

    # Pet for Owner
    client.post(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {owner_tok}"},
        json={"name": "Coco", "species": "Dog", "breed": "Shih Tzu", "gender": "female"}
    )

    return {"admin": admin_tok, "vet": vet_tok, "owner": owner_tok}


def test_admin_dashboard_stats(setup_dash_data):
    """Admin receives overall clinic statistical metrics."""
    resp = client.get(
        "/api/v1/dashboard/stats",
        headers={"Authorization": f"Bearer {setup_dash_data['admin']}"}
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["role"] == "admin"
    assert data["admin_stats"] is not None
    stats = data["admin_stats"]
    assert stats["total_users"] >= 3
    assert stats["total_veterinarians"] >= 1
    assert stats["total_pets"] >= 1
    assert "pending" in stats["appointments_by_status"]


def test_vet_dashboard_stats(setup_dash_data):
    """Veterinarian receives agenda, queue, and clinical statistics."""
    resp = client.get(
        "/api/v1/dashboard/stats",
        headers={"Authorization": f"Bearer {setup_dash_data['vet']}"}
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["role"] == "veterinarian"
    assert data["vet_stats"] is not None
    vstats = data["vet_stats"]
    assert "Dr. Dariush Rad" in vstats["veterinarian_name"]
    assert isinstance(vstats["today_appointments"], list)
    assert isinstance(vstats["upcoming_appointments"], list)


def test_owner_dashboard_stats(setup_dash_data):
    """Pet owner receives personal pets, bookings, and health summary."""
    resp = client.get(
        "/api/v1/dashboard/stats",
        headers={"Authorization": f"Bearer {setup_dash_data['owner']}"}
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["role"] == "pet_owner"
    assert data["owner_stats"] is not None
    ostats = data["owner_stats"]
    assert any(p["name"] == "Coco" for p in ostats["my_pets"])
    assert "vaccination_summary" in ostats
    assert "upcoming" in ostats["vaccination_summary"]


def test_unauthenticated_dashboard():
    """Unauthenticated request must be rejected with 401."""
    resp = client.get("/api/v1/dashboard/stats")
    assert resp.status_code == 401
