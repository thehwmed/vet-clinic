import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

ADMIN_EMAIL = "admin_search_phase14@vetclinic.com"
VET_EMAIL = "vet_search_phase14@vetclinic.com"
OWNER_EMAIL = "owner_search_phase14@vetclinic.com"
PASSWORD = "Password123!"


@pytest.fixture(scope="module")
def setup_search_data():
    # 1. Admin
    client.post(
        "/api/v1/auth/register",
        json={"email": ADMIN_EMAIL, "password": PASSWORD, "role": "admin", "first_name": "Search", "last_name": "Admin", "phone": "09121110001"}
    )
    admin_tok = client.post("/api/v1/auth/login", json={"email": ADMIN_EMAIL, "password": PASSWORD}).json()["access_token"]

    # 2. Vet
    client.post(
        "/api/v1/auth/register",
        json={
            "email": VET_EMAIL,
            "password": PASSWORD,
            "role": "veterinarian",
            "first_name": "Kourosh",
            "last_name": "Bozorg",
            "phone": "09121110002",
            "specialty": "Cardiology Specialist",
            "license_number": "VET-SRCH-14"
        }
    )
    vet_tok = client.post("/api/v1/auth/login", json={"email": VET_EMAIL, "password": PASSWORD}).json()["access_token"]
    vet_id = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {vet_tok}"}).json()["veterinarian"]["id"]

    # 3. Owner
    client.post(
        "/api/v1/auth/register",
        json={
            "email": OWNER_EMAIL,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Parastoo",
            "last_name": "Golzar",
            "phone": "09121110003"
        }
    )
    owner_tok = client.post("/api/v1/auth/login", json={"email": OWNER_EMAIL, "password": PASSWORD}).json()["access_token"]

    # Pets
    pet1 = client.post(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {owner_tok}"},
        json={"name": "Shadow", "species": "Dog", "breed": "Doberman", "gender": "male"}
    ).json()

    # Appointment
    client.post(
        "/api/v1/appointments",
        headers={"Authorization": f"Bearer {owner_tok}"},
        json={
            "pet_id": pet1["id"],
            "veterinarian_id": vet_id,
            "appointment_date": "2026-12-15",
            "appointment_time": "11:00:00",
            "reason": "Cardiac Arrhythmia Examination"
        }
    )

    return {
        "admin_tok": admin_tok,
        "vet_tok": vet_tok,
        "owner_tok": owner_tok,
        "pet1_id": pet1["id"],
        "vet_id": vet_id
    }


def test_search_pets(setup_search_data):
    """Search pet by name or breed."""
    resp = client.get(
        "/api/v1/pets?search=Shadow",
        headers={"Authorization": f"Bearer {setup_search_data['admin_tok']}"}
    )
    assert resp.status_code == 200
    pets = resp.json()
    assert any(p["name"] == "Shadow" for p in pets)


def test_search_veterinarians(setup_search_data):
    """Search vet by specialty or name."""
    resp = client.get(
        "/api/v1/veterinarians?search=Cardiology",
        headers={"Authorization": f"Bearer {setup_search_data['owner_tok']}"}
    )
    assert resp.status_code == 200
    vets = resp.json()
    assert any("Cardiology" in v["specialty"] for v in vets)


def test_search_pet_owners(setup_search_data):
    """Search pet owner by name or phone."""
    resp = client.get(
        "/api/v1/pet-owners?search=Golzar",
        headers={"Authorization": f"Bearer {setup_search_data['admin_tok']}"}
    )
    assert resp.status_code == 200
    owners = resp.json()
    assert any(o["last_name"] == "Golzar" for o in owners)


def test_search_and_filter_appointments(setup_search_data):
    """Search appointments with status, reason search, and date filter."""
    resp = client.get(
        "/api/v1/appointments?search=Cardiac&status=pending&start_date=2026-12-01&end_date=2026-12-31",
        headers={"Authorization": f"Bearer {setup_search_data['admin_tok']}"}
    )
    assert resp.status_code == 200
    appts = resp.json()
    assert len(appts) >= 1
    assert "Cardiac" in appts[0]["reason"]
    assert appts[0]["status"] == "pending"


def test_global_search_unified(setup_search_data):
    """Global search returns matching pets, vets, and owners."""
    resp = client.get(
        "/api/v1/search/global?q=Shadow",
        headers={"Authorization": f"Bearer {setup_search_data['admin_tok']}"}
    )
    assert resp.status_code == 200
    data = resp.json()
    assert "pets" in data
    assert any(p["name"] == "Shadow" for p in data["pets"])
