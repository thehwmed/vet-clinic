import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

RND = uuid.uuid4().hex[:6]
VET_EMAIL = f"vet_ai_{RND}@vetclinic.com"
OWNER_EMAIL = f"owner_ai_{RND}@vetclinic.com"
OTHER_OWNER_EMAIL = f"other_owner_ai_{RND}@vetclinic.com"
PASSWORD = "Password123!"


@pytest.fixture(scope="module")
def setup_ai_test_data():
    # 1. Register Vet
    client.post(
        "/api/v1/auth/register",
        json={
            "email": VET_EMAIL,
            "password": PASSWORD,
            "role": "veterinarian",
            "first_name": "AI",
            "last_name": "Doctor",
            "phone": "09129990001",
            "specialty": "Internal Medicine",
            "license_number": f"VET-AI-{RND}"
        }
    )
    vet_tok = client.post("/api/v1/auth/login", json={"email": VET_EMAIL, "password": PASSWORD}).json()["access_token"]

    # 2. Register Owner 1
    client.post(
        "/api/v1/auth/register",
        json={
            "email": OWNER_EMAIL,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "AI",
            "last_name": "Client",
            "phone": "09129990002"
        }
    )
    owner_tok = client.post("/api/v1/auth/login", json={"email": OWNER_EMAIL, "password": PASSWORD}).json()["access_token"]

    # 3. Register Owner 2
    client.post(
        "/api/v1/auth/register",
        json={
            "email": OTHER_OWNER_EMAIL,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Other",
            "last_name": "Client",
            "phone": "09129990003"
        }
    )
    other_tok = client.post("/api/v1/auth/login", json={"email": OTHER_OWNER_EMAIL, "password": PASSWORD}).json()["access_token"]

    # 4. Create pet for Owner 1 (Cat)
    pet_res = client.post(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {owner_tok}"},
        json={
            "name": "Simba",
            "species": "گربه",
            "breed": "DSH",
            "gender": "male",
            "birth_date": "2024-01-10",
            "weight": 4.5
        }
    )
    cat_id = pet_res.json()["id"]

    return {
        "vet_tok": vet_tok,
        "owner_tok": owner_tok,
        "other_tok": other_tok,
        "cat_id": cat_id,
    }


def test_ai_unauthenticated_forbidden():
    res1 = client.get("/api/v1/ai/common-symptoms")
    assert res1.status_code == 401

    res2 = client.post("/api/v1/ai/analyze-symptoms", json={"species": "سگ", "symptoms": ["استفراغ"]})
    assert res2.status_code == 401


def test_ai_common_symptoms_success(setup_ai_test_data):
    tok = setup_ai_test_data["vet_tok"]
    res = client.get("/api/v1/ai/common-symptoms", headers={"Authorization": f"Bearer {tok}"})
    assert res.status_code == 200
    data = res.json()
    assert "general" in data
    assert "by_species" in data
    assert "سگ" in data["by_species"]
    assert "گربه" in data["by_species"]
    assert len(data["general"]) > 0


def test_ai_feline_flutd_emergency_triage(setup_ai_test_data):
    tok = setup_ai_test_data["vet_tok"]
    payload = {
        "species": "گربه",
        "gender": "male",
        "age_months": 36,
        "symptoms": ["عدم دفع ادرار", "زور زدن در خاک", "خون در ادرار", "بی‌حالی"],
        "additional_notes": "گربه بیش از ۲۴ ساعت است ادرار نکرده و مداوم آلت خود را می‌لیسد.",
    }
    res = client.post("/api/v1/ai/analyze-symptoms", headers={"Authorization": f"Bearer {tok}"}, json=payload)
    assert res.status_code == 200
    data = res.json()
    
    assert data["triage_level"] == "اورژانسی"
    assert data["triage_color"] == "red"
    assert len(data["differential_diagnoses"]) > 0
    top_diagnosis = data["differential_diagnoses"][0]
    assert "FLUTD" in top_diagnosis["condition_fa"] or "ادراری" in top_diagnosis["condition_fa"]
    assert top_diagnosis["likelihood"] == "بالا"
    assert len(data["recommended_diagnostic_tests"]) > 0
    assert any("سونداژ" in act or "ادرار" in act for act in data["immediate_actions"])


def test_ai_canine_parvovirus_analysis(setup_ai_test_data):
    tok = setup_ai_test_data["owner_tok"]
    payload = {
        "species": "سگ",
        "age_months": 4,
        "symptoms": ["اسهال خونی", "استفراغ", "بی‌حالی", "تب"],
        "additional_notes": "توله سگ واکسینه نشده و اسهال بدبو دارد.",
    }
    res = client.post("/api/v1/ai/analyze-symptoms", headers={"Authorization": f"Bearer {tok}"}, json=payload)
    assert res.status_code == 200
    data = res.json()

    assert data["triage_level"] == "اورژانسی"
    parvo_match = next((d for d in data["differential_diagnoses"] if "پاروویروس" in d["condition_fa"]), None)
    assert parvo_match is not None
    assert parvo_match["likelihood"] == "بالا"
    assert any("CPV" in t or "پاروو" in t for t in data["recommended_diagnostic_tests"])


def test_ai_avian_egg_binding(setup_ai_test_data):
    tok = setup_ai_test_data["vet_tok"]
    payload = {
        "species": "پرنده",
        "gender": "female",
        "symptoms": ["کف قفس نشستن", "اتساع انتهای شکم", "تنفس با دهان باز", "زور زدن پرنده"],
    }
    res = client.post("/api/v1/ai/analyze-symptoms", headers={"Authorization": f"Bearer {tok}"}, json=payload)
    assert res.status_code == 200
    data = res.json()

    assert data["triage_level"] == "اورژانسی"
    assert any("احتباس تخم" in d["condition_fa"] for d in data["differential_diagnoses"])


def test_ai_rabbit_gi_stasis(setup_ai_test_data):
    tok = setup_ai_test_data["vet_tok"]
    payload = {
        "species": "خرگوش",
        "symptoms": ["عدم دفع مدفوع", "بی‌اشتهایی", "قوز کردن خرگوش", "دندان قروچه ناشی از درد"],
        "duration_days": 1,
    }
    res = client.post("/api/v1/ai/analyze-symptoms", headers={"Authorization": f"Bearer {tok}"}, json=payload)
    assert res.status_code == 200
    data = res.json()

    assert data["triage_level"] == "اورژانسی"
    assert any("استاز" in d["condition_fa"] for d in data["differential_diagnoses"])


def test_ai_mild_otitis_routine_triage(setup_ai_test_data):
    tok = setup_ai_test_data["vet_tok"]
    payload = {
        "species": "سگ",
        "symptoms": ["خارش گوش", "تکان دادن سر", "بوی بد گوش"],
    }
    res = client.post("/api/v1/ai/analyze-symptoms", headers={"Authorization": f"Bearer {tok}"}, json=payload)
    assert res.status_code == 200
    data = res.json()

    assert data["triage_level"] in ["عادی", "فوری"]
    assert any("گوش" in d["condition_fa"] for d in data["differential_diagnoses"])


def test_ai_vital_signs_critical_temperature(setup_ai_test_data):
    tok = setup_ai_test_data["vet_tok"]
    payload = {
        "species": "سگ",
        "symptoms": ["له‌له زدن شدید", "بی‌حالی"],
        "vital_signs": {
            "temperature_celsius": 41.2,
            "heart_rate_bpm": 180,
        }
    }
    res = client.post("/api/v1/ai/analyze-symptoms", headers={"Authorization": f"Bearer {tok}"}, json=payload)
    assert res.status_code == 200
    data = res.json()

    assert data["triage_level"] == "اورژانسی"
    assert any("۴۱.۲" in rf or "دمای بدن بحرانی" in rf for rf in data["red_flags"])


def test_ai_with_pet_id_auto_enrichment(setup_ai_test_data):
    tok = setup_ai_test_data["owner_tok"]
    cat_id = setup_ai_test_data["cat_id"]

    # Provide only symptoms and pet_id (no species or breed)
    payload = {
        "pet_id": cat_id,
        "species": "گربه",
        "symptoms": ["ترشحات چشم", "عطسه", "زخم زبان"],
    }
    res = client.post("/api/v1/ai/analyze-symptoms", headers={"Authorization": f"Bearer {tok}"}, json=payload)
    assert res.status_code == 200
    data = res.json()
    assert len(data["differential_diagnoses"]) > 0
    assert any("تنفسی" in d["condition_fa"] or "آنفولانزا" in d["condition_fa"] for d in data["differential_diagnoses"])


def test_ai_owner_cannot_analyze_other_owner_pet(setup_ai_test_data):
    other_tok = setup_ai_test_data["other_tok"]
    cat_id = setup_ai_test_data["cat_id"]

    payload = {
        "pet_id": cat_id,
        "species": "گربه",
        "symptoms": ["استفراغ"],
    }
    res = client.post("/api/v1/ai/analyze-symptoms", headers={"Authorization": f"Bearer {other_tok}"}, json=payload)
    assert res.status_code == 403
