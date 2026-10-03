import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

VET_EMAIL = "vet_presc_phase13@vetclinic.com"
OWNER1_EMAIL = "owner1_presc_phase13@vetclinic.com"
OWNER2_EMAIL = "owner2_presc_phase13@vetclinic.com"
PASSWORD = "Password123!"


@pytest.fixture(scope="module")
def setup_presc_data():
    # 1. Vet
    client.post(
        "/api/v1/auth/register",
        json={
            "email": VET_EMAIL,
            "password": PASSWORD,
            "role": "veterinarian",
            "first_name": "Dr. Arash",
            "last_name": "Khosravi",
            "phone": "09121115599",
            "specialty": "Pharmacology",
            "license_number": "VET-PRESC-13"
        }
    )
    vet_tok = client.post("/api/v1/auth/login", json={"email": VET_EMAIL, "password": PASSWORD}).json()["access_token"]

    # 2. Owner 1
    client.post(
        "/api/v1/auth/register",
        json={
            "email": OWNER1_EMAIL,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Arman",
            "last_name": "Yousefi",
            "phone": "09127776655"
        }
    )
    owner1_tok = client.post("/api/v1/auth/login", json={"email": OWNER1_EMAIL, "password": PASSWORD}).json()["access_token"]

    # Pet for Owner 1
    pet1 = client.post(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {owner1_tok}"},
        json={"name": "Lucy", "species": "Dog", "breed": "Poodle", "gender": "female"}
    ).json()

    # Medical Record for Pet 1
    record1 = client.post(
        "/api/v1/medical-records",
        headers={"Authorization": f"Bearer {vet_tok}"},
        json={
            "pet_id": pet1["id"],
            "symptoms": "Ear scratching and redness",
            "diagnosis": "Otitis Externa",
            "treatment": "Ear cleaning and topical antibiotic drops"
        }
    ).json()

    # 3. Owner 2
    client.post(
        "/api/v1/auth/register",
        json={
            "email": OWNER2_EMAIL,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Shirin",
            "last_name": "Vali",
            "phone": "09126663322"
        }
    )
    owner2_tok = client.post("/api/v1/auth/login", json={"email": OWNER2_EMAIL, "password": PASSWORD}).json()["access_token"]

    return {
        "vet_tok": vet_tok,
        "owner1_tok": owner1_tok,
        "owner2_tok": owner2_tok,
        "record1_id": record1["id"]
    }


def test_create_prescription_by_vet(setup_presc_data):
    """Veterinarian can prescribe medications attached to a medical record."""
    resp = client.post(
        "/api/v1/prescriptions",
        headers={"Authorization": f"Bearer {setup_presc_data['vet_tok']}"},
        json={
            "medical_record_id": setup_presc_data["record1_id"],
            "medicine_name": "Amoxicillin Drops",
            "dosage": "5 drops",
            "frequency": "Twice daily",
            "duration": "10 days",
            "instructions": "Administer directly into ear canal after cleansing"
        }
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["medicine_name"] == "Amoxicillin Drops"
    assert data["dosage"] == "5 drops"
    assert data["medical_record_id"] == setup_presc_data["record1_id"]
    assert "id" in data
    assert data["medical_record"] is not None
    assert data["medical_record"]["pet"] is not None
    assert data["medical_record"]["pet"]["name"] == "Lucy"


def test_owner_can_view_pet_prescriptions(setup_presc_data):
    """Owner 1 can view prescriptions issued for their pet's record."""
    resp = client.get(
        f"/api/v1/prescriptions?medical_record_id={setup_presc_data['record1_id']}",
        headers={"Authorization": f"Bearer {setup_presc_data['owner1_tok']}"}
    )
    assert resp.status_code == 200
    prescs = resp.json()
    assert len(prescs) >= 1
    assert prescs[0]["medicine_name"] == "Amoxicillin Drops"


def test_other_owner_forbidden_from_viewing_prescription(setup_presc_data):
    """Owner 2 cannot access Owner 1's pet prescription."""
    # List by Owner 2
    resp_list = client.get(
        f"/api/v1/prescriptions?medical_record_id={setup_presc_data['record1_id']}",
        headers={"Authorization": f"Bearer {setup_presc_data['owner2_tok']}"}
    )
    assert resp_list.status_code == 200
    assert len(resp_list.json()) == 0

    # Direct ID access
    prescs_vet = client.get(
        f"/api/v1/prescriptions?medical_record_id={setup_presc_data['record1_id']}",
        headers={"Authorization": f"Bearer {setup_presc_data['vet_tok']}"}
    ).json()
    presc_id = prescs_vet[0]["id"]

    resp_direct = client.get(
        f"/api/v1/prescriptions/{presc_id}",
        headers={"Authorization": f"Bearer {setup_presc_data['owner2_tok']}"}
    )
    assert resp_direct.status_code == 403


def test_owner_cannot_issue_prescription(setup_presc_data):
    """Pet owner cannot issue a prescription (403 Forbidden)."""
    resp = client.post(
        "/api/v1/prescriptions",
        headers={"Authorization": f"Bearer {setup_presc_data['owner1_tok']}"},
        json={
            "medical_record_id": setup_presc_data["record1_id"],
            "medicine_name": "Unauthorized Drug",
            "dosage": "1 pill",
            "frequency": "Daily",
            "duration": "3 days"
        }
    )
    assert resp.status_code == 403
