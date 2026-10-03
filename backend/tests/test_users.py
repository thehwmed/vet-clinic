import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

ADMIN_EMAIL = "admin_users_phase8@vetclinic.com"
VET_EMAIL = "vet_users_phase8@vetclinic.com"
OWNER_EMAIL = "owner_users_phase8@vetclinic.com"
PASSWORD = "Password123!"


@pytest.fixture(scope="module")
def setup_users():
    # 1. Admin
    client.post(
        "/api/v1/auth/register",
        json={
            "email": ADMIN_EMAIL,
            "password": PASSWORD,
            "role": "admin",
            "first_name": "Admin",
            "last_name": "Supervisor",
            "phone": "09124444444"
        }
    )
    admin_tok = client.post("/api/v1/auth/login", json={"email": ADMIN_EMAIL, "password": PASSWORD}).json()["access_token"]

    # 2. Vet
    client.post(
        "/api/v1/auth/register",
        json={
            "email": VET_EMAIL,
            "password": PASSWORD,
            "role": "veterinarian",
            "first_name": "Dr. Reza",
            "last_name": "Moradi",
            "phone": "09125555555",
            "specialty": "Internal Medicine",
            "license_number": "VET-PHASE8-01"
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
            "first_name": "Maryam",
            "last_name": "Kamali",
            "phone": "09126666666",
            "address": "Shiraz, Zand St"
        }
    )
    owner_tok = client.post("/api/v1/auth/login", json={"email": OWNER_EMAIL, "password": PASSWORD}).json()["access_token"]

    return {"admin": admin_tok, "vet": vet_tok, "owner": owner_tok}


def test_admin_list_users(setup_users):
    """Admin can list all users."""
    resp = client.get(
        "/api/v1/users",
        headers={"Authorization": f"Bearer {setup_users['admin']}"}
    )
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)
    assert len(data) >= 3


def test_pet_owner_forbidden_from_list_users(setup_users):
    """Regular user cannot list all users."""
    resp = client.get(
        "/api/v1/users",
        headers={"Authorization": f"Bearer {setup_users['owner']}"}
    )
    assert resp.status_code == 403


def test_admin_create_veterinarian(setup_users):
    """Admin can create a new veterinarian."""
    resp = client.post(
        "/api/v1/veterinarians",
        headers={"Authorization": f"Bearer {setup_users['admin']}"},
        json={
            "email": "dr_new_phase8@vetclinic.com",
            "password": "Password123!",
            "first_name": "Nima",
            "last_name": "Tavakkoli",
            "phone": "09127777777",
            "specialty": "Dermatology",
            "license_number": "VET-PHASE8-999"
        }
    )
    assert resp.status_code in [201, 409]
    if resp.status_code == 201:
        data = resp.json()
        assert data["specialty"] == "Dermatology"
        assert data["license_number"] == "VET-PHASE8-999"


def test_list_veterinarians_authenticated(setup_users):
    """Any authenticated user (e.g. Owner) can view active veterinarians."""
    resp = client.get(
        "/api/v1/veterinarians",
        headers={"Authorization": f"Bearer {setup_users['owner']}"}
    )
    assert resp.status_code == 200
    vets = resp.json()
    assert isinstance(vets, list)
    assert len(vets) >= 1


def test_list_pet_owners(setup_users):
    """Admin and Vet can view pet owners list."""
    resp = client.get(
        "/api/v1/pet-owners",
        headers={"Authorization": f"Bearer {setup_users['vet']}"}
    )
    assert resp.status_code == 200
    owners = resp.json()
    assert isinstance(owners, list)
    assert len(owners) >= 1


def test_owner_forbidden_from_listing_other_owners(setup_users):
    """Pet owner cannot list other pet owners."""
    resp = client.get(
        "/api/v1/pet-owners",
        headers={"Authorization": f"Bearer {setup_users['owner']}"}
    )
    assert resp.status_code == 403


def test_update_pet_owner_profile(setup_users):
    """Pet owner can update their own profile."""
    # Get current user profile to obtain owner id
    me = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {setup_users['owner']}"}
    ).json()
    owner_id = me["pet_owner"]["id"]

    resp = client.put(
        f"/api/v1/pet-owners/{owner_id}",
        headers={"Authorization": f"Bearer {setup_users['owner']}"},
        json={
            "phone": "09129999999",
            "address": "Tehran, Valiasr St"
        }
    )
    assert resp.status_code == 200
    updated = resp.json()
    assert updated["phone"] == "09129999999"
    assert updated["address"] == "Tehran, Valiasr St"
