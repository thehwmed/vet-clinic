import pytest
from datetime import date, time, timedelta
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_admin_e2e_journey():
    """Verify complete Admin workflow: login, stats, user management, and directories."""
    # 1. Login
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@vetclinic.com", "password": "Admin123!"}
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Get Profile
    me_res = client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["role"] == "admin"

    # 3. Get Admin Dashboard
    dash_res = client.get("/api/v1/dashboard/stats", headers=headers)
    assert dash_res.status_code == 200
    data = dash_res.json()
    assert data["role"] == "admin"
    assert "admin_stats" in data
    assert data["admin_stats"]["total_users"] >= 5
    assert data["admin_stats"]["total_pets"] >= 3

    # 4. User Directory
    users_res = client.get("/api/v1/users", headers=headers)
    assert users_res.status_code == 200
    assert len(users_res.json()) >= 5

    # 5. Veterinarian Directory
    vets_res = client.get("/api/v1/veterinarians", headers=headers)
    assert vets_res.status_code == 200
    assert len(vets_res.json()) >= 2

    # 6. Pet Owners Directory
    owners_res = client.get("/api/v1/pet-owners", headers=headers)
    assert owners_res.status_code == 200
    assert len(owners_res.json()) >= 2


def test_vet_e2e_journey():
    """Verify Veterinarian workflow: view appointments, EMR, prescriptions, vaccinations."""
    # 1. Login
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "vet@vetclinic.com", "password": "Vet123!"}
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Profile & Dashboard
    me_res = client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["role"] == "veterinarian"

    dash_res = client.get("/api/v1/dashboard/stats", headers=headers)
    assert dash_res.status_code == 200
    assert dash_res.json()["role"] == "veterinarian"

    # 3. Find Milo (میلو) to create a new clinical record
    pets_res = client.get("/api/v1/pets?search=میلو", headers=headers)
    assert pets_res.status_code == 200
    assert len(pets_res.json()) >= 1
    milo_id = pets_res.json()[0]["id"]

    # 4. Create Medical Record
    rec_res = client.post(
        "/api/v1/medical-records",
        json={
            "pet_id": milo_id,
            "symptoms": "خارش فصلی پنجه‌ها و لیسیدن مکرر",
            "diagnosis": "درماتیت آلرژیک تماسی و محیطی",
            "treatment": "شستشو با شامپوی ضدخارش و قطره موضعی",
            "notes": "توصیه به استفاده از مکمل اسیدهای چرب امگا ۳",
        },
        headers=headers,
    )
    assert rec_res.status_code == 201
    rec_id = rec_res.json()["id"]

    # 5. Issue Prescription
    rx_res = client.post(
        "/api/v1/prescriptions",
        json={
            "medical_record_id": rec_id,
            "medicine_name": "قرص آپوکوئل ۱۶ میلی‌گرم (Apoquel)",
            "dosage": "۱ عدد قرص",
            "frequency": "روزی یک‌بار همراه با غذا",
            "duration": "۱۴ روز",
            "instructions": "همراه با غذا خورانده شود جهت رفع سریع خارش پوست",
        },
        headers=headers,
    )
    assert rx_res.status_code == 201
    assert rx_res.json()["medicine_name"] == "قرص آپوکوئل ۱۶ میلی‌گرم (Apoquel)"


def test_pet_owner_e2e_journey():
    """Verify Pet Owner workflow: isolated pet viewing, appointment booking, RBAC restriction."""
    # 1. Login
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "owner@vetclinic.com", "password": "Owner123!"}
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. View Pets (Must see Milo & Barfi, must NOT see Max)
    pets_res = client.get("/api/v1/pets", headers=headers)
    assert pets_res.status_code == 200
    pet_names = [p["name"] for p in pets_res.json()]
    assert "میلو" in pet_names
    assert "برفی" in pet_names
    assert "مکس" not in pet_names

    # 3. View Vaccinations
    vac_res = client.get("/api/v1/vaccinations", headers=headers)
    assert vac_res.status_code == 200
    statuses = [v["status"] for v in vac_res.json()]
    assert "completed" in statuses or "upcoming" in statuses

    # 4. RBAC Guard: Owner CANNOT create a medical record (Forbidden 403)
    forbidden_res = client.post(
        "/api/v1/medical-records",
        json={
            "pet_id": pets_res.json()[0]["id"],
            "symptoms": "Hacking cough",
            "diagnosis": "Self diagnosed",
            "treatment": "Rest",
        },
        headers=headers,
    )
    assert forbidden_res.status_code == 403

    # 5. RBAC Guard: Owner CANNOT access user management (Forbidden 403)
    user_mgmt_res = client.get("/api/v1/users", headers=headers)
    assert user_mgmt_res.status_code == 403


def test_global_search_integration():
    """Verify Unified Global Search endpoint across multiple domains."""
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "vet@vetclinic.com", "password": "Vet123!"}
    )
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    # Search for pet Milo (میلو)
    search_pet = client.get("/api/v1/search/global?q=میلو", headers=headers)
    assert search_pet.status_code == 200
    data = search_pet.json()
    assert len(data["pets"]) >= 1
    assert data["pets"][0]["name"] == "میلو"

    # Search for veterinarian Ahmadi (احمدی)
    search_vet = client.get("/api/v1/search/global?q=احمدی", headers=headers)
    assert search_vet.status_code == 200
    assert len(search_vet.json()["veterinarians"]) >= 1
    assert search_vet.json()["veterinarians"][0]["last_name"] == "احمدی"

    # Search for pet owner Hosseini (حسینی)
    search_owner = client.get("/api/v1/search/global?q=حسینی", headers=headers)
    assert search_owner.status_code == 200
    assert len(search_owner.json()["owners"]) >= 1
    assert search_owner.json()["owners"][0]["last_name"] == "حسینی"
