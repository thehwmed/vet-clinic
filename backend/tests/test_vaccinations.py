from datetime import date, timedelta
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

VET_EMAIL = "vet_vac_phase12@vetclinic.com"
OWNER_EMAIL = "owner_vac_phase12@vetclinic.com"
PASSWORD = "Password123!"


@pytest.fixture(scope="module")
def setup_vac_data():
    # 1. Vet
    client.post(
        "/api/v1/auth/register",
        json={
            "email": VET_EMAIL,
            "password": PASSWORD,
            "role": "veterinarian",
            "first_name": "Dr. Mina",
            "last_name": "Rostami",
            "phone": "09121118899",
            "specialty": "Preventive Medicine",
            "license_number": "VET-VAC-12"
        }
    )
    vet_tok = client.post("/api/v1/auth/login", json={"email": VET_EMAIL, "password": PASSWORD}).json()["access_token"]

    # 2. Owner
    client.post(
        "/api/v1/auth/register",
        json={
            "email": OWNER_EMAIL,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Omid",
            "last_name": "Daneshpour",
            "phone": "09129990011"
        }
    )
    owner_tok = client.post("/api/v1/auth/login", json={"email": OWNER_EMAIL, "password": PASSWORD}).json()["access_token"]

    # Pet
    pet = client.post(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {owner_tok}"},
        json={"name": "Maxi", "species": "Dog", "breed": "Husky", "gender": "male"}
    ).json()

    return {"vet_tok": vet_tok, "owner_tok": owner_tok, "pet_id": pet["id"]}


def test_create_vaccination_completed_status(setup_vac_data):
    """Vaccination with no next_due_date defaults to completed status."""
    today = date.today()
    resp = client.post(
        "/api/v1/vaccinations",
        headers={"Authorization": f"Bearer {setup_vac_data['vet_tok']}"},
        json={
            "pet_id": setup_vac_data["pet_id"],
            "vaccine_name": "Rabies Single Dose",
            "vaccination_date": today.isoformat(),
            "next_due_date": None,
            "notes": "One-time booster shot"
        }
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["status"] == "completed"
    assert data["vaccine_name"] == "Rabies Single Dose"


def test_create_vaccination_upcoming_status(setup_vac_data):
    """Vaccination with future next_due_date calculates to upcoming status."""
    today = date.today()
    future_date = today + timedelta(days=60)
    resp = client.post(
        "/api/v1/vaccinations",
        headers={"Authorization": f"Bearer {setup_vac_data['vet_tok']}"},
        json={
            "pet_id": setup_vac_data["pet_id"],
            "vaccine_name": "DHPP 1st Dose",
            "vaccination_date": today.isoformat(),
            "next_due_date": future_date.isoformat(),
            "notes": "Booster needed in 2 months"
        }
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["status"] == "upcoming"


def test_create_vaccination_overdue_status(setup_vac_data):
    """Vaccination with past next_due_date calculates to overdue status."""
    past_admin_date = date.today() - timedelta(days=400)
    past_due_date = date.today() - timedelta(days=35)
    resp = client.post(
        "/api/v1/vaccinations",
        headers={"Authorization": f"Bearer {setup_vac_data['vet_tok']}"},
        json={
            "pet_id": setup_vac_data["pet_id"],
            "vaccine_name": "Bordetella Annual",
            "vaccination_date": past_admin_date.isoformat(),
            "next_due_date": past_due_date.isoformat(),
            "notes": "Annual booster required"
        }
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["status"] == "overdue"


def test_owner_can_view_vaccinations(setup_vac_data):
    """Owner can view their pet's vaccination cards."""
    resp = client.get(
        f"/api/v1/vaccinations?pet_id={setup_vac_data['pet_id']}",
        headers={"Authorization": f"Bearer {setup_vac_data['owner_tok']}"}
    )
    assert resp.status_code == 200
    vacs = resp.json()
    assert len(vacs) == 3
    statuses = {v["status"] for v in vacs}
    assert {"completed", "upcoming", "overdue"}.issubset(statuses)


def test_owner_forbidden_from_recording_vaccine(setup_vac_data):
    """Owner cannot record vaccination (403 Forbidden)."""
    resp = client.post(
        "/api/v1/vaccinations",
        headers={"Authorization": f"Bearer {setup_vac_data['owner_tok']}"},
        json={
            "pet_id": setup_vac_data["pet_id"],
            "vaccine_name": "Unauthorized Vaccine",
            "vaccination_date": date.today().isoformat()
        }
    )
    assert resp.status_code == 403
