import uuid
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

PASSWORD = "Password123!"


@pytest.fixture(scope="module")
def setup_data():
    uid = uuid.uuid4().hex[:6]
    vet_email = f"vet_appt_{uid}@vetclinic.com"
    owner_email = f"owner_appt_{uid}@vetclinic.com"
    lic = f"VET-{uid}"

    # 1. Register Vet
    reg_vet = client.post(
        "/api/v1/auth/register",
        json={
            "email": vet_email,
            "password": PASSWORD,
            "role": "veterinarian",
            "first_name": "Dr. Farhad",
            "last_name": "Pishva",
            "phone": "09121113344",
            "specialty": "Dentistry",
            "license_number": lic
        }
    )
    assert reg_vet.status_code == 201
    vet_tok = client.post("/api/v1/auth/login", json={"email": vet_email, "password": PASSWORD}).json()["access_token"]
    vet_profile = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {vet_tok}"}).json()["veterinarian"]
    vet_id = vet_profile["id"]

    # 2. Register Owner
    reg_owner = client.post(
        "/api/v1/auth/register",
        json={
            "email": owner_email,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Roya",
            "last_name": "Soltani",
            "phone": "09122224455"
        }
    )
    assert reg_owner.status_code == 201
    owner_tok = client.post("/api/v1/auth/login", json={"email": owner_email, "password": PASSWORD}).json()["access_token"]

    # 3. Create Pet for Owner
    pet_resp = client.post(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {owner_tok}"},
        json={
            "name": "Bella",
            "species": "Cat",
            "breed": "British Shorthair",
            "gender": "female"
        }
    )
    pet_id = pet_resp.json()["id"]

    return {
        "vet_tok": vet_tok,
        "vet_id": vet_id,
        "owner_tok": owner_tok,
        "pet_id": pet_id
    }


def test_book_appointment_success(setup_data):
    """Pet Owner can book an appointment."""
    resp = client.post(
        "/api/v1/appointments",
        headers={"Authorization": f"Bearer {setup_data['owner_tok']}"},
        json={
            "pet_id": setup_data["pet_id"],
            "veterinarian_id": setup_data["vet_id"],
            "appointment_date": "2026-11-10",
            "appointment_time": "10:30:00",
            "reason": "Routine Dental Examination"
        }
    )
    assert resp.status_code == 201
    appt = resp.json()
    assert appt["status"] == "pending"
    assert appt["reason"] == "Routine Dental Examination"
    assert "id" in appt


def test_prevent_double_booking_conflict(setup_data):
    """Booking the same veterinarian at the exact same date and time slot must return 409 Conflict."""
    resp = client.post(
        "/api/v1/appointments",
        headers={"Authorization": f"Bearer {setup_data['owner_tok']}"},
        json={
            "pet_id": setup_data["pet_id"],
            "veterinarian_id": setup_data["vet_id"],
            "appointment_date": "2026-11-10",
            "appointment_time": "10:30:00",
            "reason": "Another checkup"
        }
    )
    assert resp.status_code == 409
    assert "already booked" in resp.json()["detail"]


def test_vet_confirm_appointment(setup_data):
    """Veterinarian can confirm an appointment."""
    # List appointments for vet
    list_resp = client.get(
        "/api/v1/appointments",
        headers={"Authorization": f"Bearer {setup_data['vet_tok']}"}
    )
    assert list_resp.status_code == 200
    appts = list_resp.json()
    target_appt = next(a for a in appts if a["pet_id"] == setup_data["pet_id"])

    # Confirm
    confirm_resp = client.put(
        f"/api/v1/appointments/{target_appt['id']}/status",
        headers={"Authorization": f"Bearer {setup_data['vet_tok']}"},
        json={"status": "confirmed", "notes": "Approved for 10:30 AM"}
    )
    assert confirm_resp.status_code == 200
    assert confirm_resp.json()["status"] == "confirmed"


def test_owner_cannot_arbitrarily_confirm_appointment(setup_data):
    """Pet Owner cannot set status to confirmed (only cancel is allowed)."""
    list_resp = client.get(
        "/api/v1/appointments",
        headers={"Authorization": f"Bearer {setup_data['owner_tok']}"}
    )
    target_appt = list_resp.json()[0]

    resp = client.put(
        f"/api/v1/appointments/{target_appt['id']}/status",
        headers={"Authorization": f"Bearer {setup_data['owner_tok']}"},
        json={"status": "completed"}
    )
    assert resp.status_code == 403


def test_owner_can_cancel_appointment(setup_data):
    """Pet Owner can cancel their own appointment."""
    list_resp = client.get(
        "/api/v1/appointments",
        headers={"Authorization": f"Bearer {setup_data['owner_tok']}"}
    )
    target_appt = list_resp.json()[0]

    cancel_resp = client.put(
        f"/api/v1/appointments/{target_appt['id']}/status",
        headers={"Authorization": f"Bearer {setup_data['owner_tok']}"},
        json={"status": "cancelled", "notes": "Unable to attend"}
    )
    assert cancel_resp.status_code == 200
    assert cancel_resp.json()["status"] == "cancelled"
