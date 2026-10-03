import uuid
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

PASSWORD = "Password123!"


@pytest.fixture(scope="module")
def setup_medical_data():
    uid = uuid.uuid4().hex[:6]
    vet_email = f"vet_med_{uid}@vetclinic.com"
    owner1_email = f"owner1_med_{uid}@vetclinic.com"
    owner2_email = f"owner2_med_{uid}@vetclinic.com"
    lic = f"VET-MED-{uid}"

    # 1. Vet
    reg_vet = client.post(
        "/api/v1/auth/register",
        json={
            "email": vet_email,
            "password": PASSWORD,
            "role": "veterinarian",
            "first_name": "Dr. Saman",
            "last_name": "Naderi",
            "phone": "09123335566",
            "specialty": "General Medicine",
            "license_number": lic
        }
    )
    assert reg_vet.status_code == 201
    vet_tok = client.post("/api/v1/auth/login", json={"email": vet_email, "password": PASSWORD}).json()["access_token"]
    vet_profile = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {vet_tok}"}).json()["veterinarian"]

    # 2. Owner 1
    reg_owner1 = client.post(
        "/api/v1/auth/register",
        json={
            "email": owner1_email,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Babak",
            "last_name": "Zandi",
            "phone": "09124447788"
        }
    )
    assert reg_owner1.status_code == 201
    owner1_tok = client.post("/api/v1/auth/login", json={"email": owner1_email, "password": PASSWORD}).json()["access_token"]

    # Pet for Owner 1
    pet1_res = client.post(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {owner1_tok}"},
        json={"name": "Rocky", "species": "Dog", "breed": "German Shepherd", "gender": "male"}
    )
    assert pet1_res.status_code == 201
    pet1 = pet1_res.json()

    # Appointment for Pet 1
    appt_res = client.post(
        "/api/v1/appointments",
        headers={"Authorization": f"Bearer {owner1_tok}"},
        json={
            "pet_id": pet1["id"],
            "veterinarian_id": vet_profile["id"],
            "appointment_date": "2026-11-20",
            "appointment_time": "14:00:00",
            "reason": "Lethargy and vomiting"
        }
    )
    assert appt_res.status_code == 201
    appt = appt_res.json()

    # 3. Owner 2
    reg_owner2 = client.post(
        "/api/v1/auth/register",
        json={
            "email": owner2_email,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Sara",
            "last_name": "Tehrani",
            "phone": "09128889900"
        }
    )
    assert reg_owner2.status_code == 201
    owner2_tok = client.post("/api/v1/auth/login", json={"email": owner2_email, "password": PASSWORD}).json()["access_token"]

    return {
        "vet_tok": vet_tok,
        "owner1_tok": owner1_tok,
        "owner2_tok": owner2_tok,
        "pet1_id": pet1["id"],
        "appt_id": appt["id"]
    }


def test_create_medical_record_by_vet(setup_medical_data):
    """Veterinarian can record medical diagnosis and treatment."""
    resp = client.post(
        "/api/v1/medical-records",
        headers={"Authorization": f"Bearer {setup_medical_data['vet_tok']}"},
        json={
            "pet_id": setup_medical_data["pet1_id"],
            "appointment_id": setup_medical_data["appt_id"],
            "symptoms": "High fever, loss of appetite, acute vomiting",
            "diagnosis": "Acute Gastroenteritis",
            "treatment": "Fluid therapy and antiemetic administration",
            "notes": "Follow up in 48 hours"
        }
    )
    assert resp.status_code == 201
    record = resp.json()
    assert record["diagnosis"] == "Acute Gastroenteritis"
    assert record["pet_id"] == setup_medical_data["pet1_id"]
    assert "id" in record
    assert record["pet"] is not None
    assert record["pet"]["name"] == "Rocky"
    assert record["pet"]["species"] == "Dog"

    # Verify that the linked appointment is automatically set to completed
    appt_resp = client.get(
        f"/api/v1/appointments/{setup_medical_data['appt_id']}",
        headers={"Authorization": f"Bearer {setup_medical_data['vet_tok']}"}
    )
    assert appt_resp.status_code == 200
    assert appt_resp.json()["status"] == "completed"


def test_owner_can_view_pet_medical_history(setup_medical_data):
    """Pet Owner 1 can view their pet's medical record."""
    resp = client.get(
        f"/api/v1/medical-records?pet_id={setup_medical_data['pet1_id']}",
        headers={"Authorization": f"Bearer {setup_medical_data['owner1_tok']}"}
    )
    assert resp.status_code == 200
    records = resp.json()
    assert len(records) >= 1
    assert records[0]["diagnosis"] == "Acute Gastroenteritis"
    assert records[0]["pet"]["name"] == "Rocky"


def test_other_owner_forbidden_from_viewing_record(setup_medical_data):
    """Owner 2 cannot access Owner 1's pet medical record."""
    # List by Owner 2
    resp_list = client.get(
        f"/api/v1/medical-records?pet_id={setup_medical_data['pet1_id']}",
        headers={"Authorization": f"Bearer {setup_medical_data['owner2_tok']}"}
    )
    assert resp_list.status_code == 200
    # List is empty for Owner 2 because they don't own pet 1
    assert len(resp_list.json()) == 0

    # Direct ID access
    records_vet = client.get(
        "/api/v1/medical-records",
        headers={"Authorization": f"Bearer {setup_medical_data['vet_tok']}"}
    ).json()
    target_id = records_vet[0]["id"]

    resp_direct = client.get(
        f"/api/v1/medical-records/{target_id}",
        headers={"Authorization": f"Bearer {setup_medical_data['owner2_tok']}"}
    )
    assert resp_direct.status_code == 403


def test_owner_cannot_create_medical_record(setup_medical_data):
    """Pet Owner cannot create a medical record (403 Forbidden)."""
    resp = client.post(
        "/api/v1/medical-records",
        headers={"Authorization": f"Bearer {setup_medical_data['owner1_tok']}"},
        json={
            "pet_id": setup_medical_data["pet1_id"],
            "symptoms": "Cough",
            "diagnosis": "Self diagnosed",
            "treatment": "None"
        }
    )
    assert resp.status_code == 403


def test_admin_create_medical_record_with_specific_vet(setup_medical_data):
    """Admin can create medical record and specify which veterinarian examined the pet."""
    admin_tok = client.post("/api/v1/auth/login", json={"email": "admin@vetclinic.com", "password": "Admin123!"}).json()["access_token"]
    vet_id = client.get("/api/v1/veterinarians", headers={"Authorization": f"Bearer {admin_tok}"}).json()[0]["id"]

    resp = client.post(
        "/api/v1/medical-records",
        headers={"Authorization": f"Bearer {admin_tok}"},
        json={
            "pet_id": setup_medical_data["pet1_id"],
            "veterinarian_id": vet_id,
            "symptoms": "Annual wellness checkup, mild tartar",
            "diagnosis": "Healthy with Grade 1 Dental Tartar",
            "treatment": "Routine scale and polish recommended",
            "notes": "Vital signs normal"
        }
    )
    assert resp.status_code == 201
    rec = resp.json()
    assert rec["veterinarian_id"] == vet_id
    assert rec["pet"]["name"] == "Rocky"
