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

    # 4. Register Admin
    admin_email = f"admin_ai_{RND}@vetclinic.com"
    client.post(
        "/api/v1/auth/register",
        json={
            "email": admin_email,
            "password": PASSWORD,
            "role": "admin",
            "first_name": "AI",
            "last_name": "Admin",
            "phone": "09129990004"
        }
    )
    admin_tok = client.post("/api/v1/auth/login", json={"email": admin_email, "password": PASSWORD}).json()["access_token"]

    # 5. Create pet for Owner 1 (Cat)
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
        "admin_tok": admin_tok,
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


def test_ai_contraindications_and_vitals_evaluation(setup_ai_test_data):
    tok = setup_ai_test_data["vet_tok"]
    # Test for Cat: should include paracetamol warning
    cat_res = client.post(
        "/api/v1/ai/analyze-symptoms",
        headers={"Authorization": f"Bearer {tok}"},
        json={
            "species": "گربه",
            "symptoms": ["تب", "بی‌حالی"],
            "vital_signs": {"temperature_celsius": 39.8, "heart_rate_bpm": 180, "respiratory_rate": 28}
        }
    )
    assert cat_res.status_code == 200
    cat_data = cat_res.json()
    assert "contraindications_warnings" in cat_data
    assert any("استامینوفن" in w or "پرمترین" in w for w in cat_data["contraindications_warnings"])
    assert cat_data["vital_signs_evaluation"] is not None

    # Test for Rabbit: should include oral penicillin/amoxicillin warning
    rabbit_res = client.post(
        "/api/v1/ai/analyze-symptoms",
        headers={"Authorization": f"Bearer {tok}"},
        json={
            "species": "خرگوش",
            "symptoms": ["بی‌اشتهایی", "قطع مدفوع"],
        }
    )
    assert rabbit_res.status_code == 200
    rabbit_data = rabbit_res.json()
    assert any("پنی‌سیلین" in w or "آموکسی‌سیلین" in w or "انتروتوکسمی" in w for w in rabbit_data["contraindications_warnings"])


def test_ai_pancreatitis_and_pyometra_diagnosis(setup_ai_test_data):
    tok = setup_ai_test_data["vet_tok"]
    # Pancreatitis in dog
    panc_res = client.post(
        "/api/v1/ai/analyze-symptoms",
        headers={"Authorization": f"Bearer {tok}"},
        json={
            "species": "سگ",
            "symptoms": ["درد شدید شکم", "وضعیت دعا کردن", "استفراغ زرداب", "خوردن غذای چرب"],
        }
    )
    assert panc_res.status_code == 200
    panc_data = panc_res.json()
    assert any("پانکراتیت" in d["condition_fa"] for d in panc_data["differential_diagnoses"])

    # Pyometra in intact female dog
    pyo_res = client.post(
        "/api/v1/ai/analyze-symptoms",
        headers={"Authorization": f"Bearer {tok}"},
        json={
            "species": "سگ",
            "gender": "female",
            "symptoms": ["ترشح چرکی خونی", "پرنوشی", "پرادراری", "بی‌حالی ماده", "فحلی اخیر"],
        }
    )
    assert pyo_res.status_code == 200
    pyo_data = pyo_res.json()
    assert any("پایومتر" in d["condition_fa"] or "رحم" in d["condition_fa"] for d in pyo_data["differential_diagnoses"])


def test_ai_feline_hepatic_lipidosis(setup_ai_test_data):
    tok = setup_ai_test_data["vet_tok"]
    res = client.post(
        "/api/v1/ai/analyze-symptoms",
        headers={"Authorization": f"Bearer {tok}"},
        json={
            "species": "گربه",
            "symptoms": ["غذا نخوردن گربه چاق", "زردی چشم", "یرقان", "استفراغ"],
            "additional_notes": "گربه دارای اضافه وزن بیش از ۴ روز است غذا نخورده است."
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert any("کبد چرب" in d["condition_fa"] or "لیپیدوز" in d["condition_fa"] for d in data["differential_diagnoses"])


def test_ai_admin_only_settings_permissions(setup_ai_test_data):
    vet_tok = setup_ai_test_data["vet_tok"]
    owner_tok = setup_ai_test_data["owner_tok"]
    admin_tok = setup_ai_test_data["admin_tok"]

    # 1. Non-admin users cannot access GET /ai/settings
    res1 = client.get("/api/v1/ai/settings", headers={"Authorization": f"Bearer {owner_tok}"})
    assert res1.status_code == 403

    res2 = client.get("/api/v1/ai/settings", headers={"Authorization": f"Bearer {vet_tok}"})
    assert res2.status_code == 403

    # 2. Admin can access GET /ai/settings
    res3 = client.get("/api/v1/ai/settings", headers={"Authorization": f"Bearer {admin_tok}"})
    assert res3.status_code == 200
    data3 = res3.json()
    assert "provider" in data3
    assert "is_enabled" in data3

    # 3. Non-admin cannot access PUT /ai/settings
    res4 = client.put(
        "/api/v1/ai/settings",
        headers={"Authorization": f"Bearer {vet_tok}"},
        json={"provider": "gemini", "model_name": "gemini-1.5-flash"}
    )
    assert res4.status_code == 403

    # 4. Admin can update PUT /ai/settings
    res5 = client.put(
        "/api/v1/ai/settings",
        headers={"Authorization": f"Bearer {admin_tok}"},
        json={
            "provider": "gemini",
            "model_name": "gemini-1.5-flash",
            "api_key": "AIzaSy_dummy_clinic_key_for_test",
            "is_enabled": True
        }
    )
    assert res5.status_code == 200
    data5 = res5.json()
    assert data5["has_api_key"] is True
    assert data5["masked_api_key"] is not None


def test_ai_public_status_endpoint(setup_ai_test_data):
    vet_tok = setup_ai_test_data["vet_tok"]
    owner_tok = setup_ai_test_data["owner_tok"]

    res_vet = client.get("/api/v1/ai/status", headers={"Authorization": f"Bearer {vet_tok}"})
    assert res_vet.status_code == 200
    assert "is_configured" in res_vet.json()

    res_owner = client.get("/api/v1/ai/status", headers={"Authorization": f"Bearer {owner_tok}"})
    assert res_owner.status_code == 200


def test_ai_test_connection_endpoint(setup_ai_test_data):
    vet_tok = setup_ai_test_data["vet_tok"]
    admin_tok = setup_ai_test_data["admin_tok"]

    # 1. Non-admin forbidden
    vet_res = client.post(
        "/api/v1/ai/test-connection",
        headers={"Authorization": f"Bearer {vet_tok}"},
        json={"provider": "gemini", "api_key": "any_key"}
    )
    assert vet_res.status_code == 403

    # 2. Admin test with invalid key -> success=False, no 500 error
    admin_res = client.post(
        "/api/v1/ai/test-connection",
        headers={"Authorization": f"Bearer {admin_tok}"},
        json={
            "provider": "gemini",
            "api_key": "invalid_test_api_key_12345678",
            "model_name": "gemini-1.5-flash",
        }
    )
    assert admin_res.status_code == 200
    data = admin_res.json()
    assert "success" in data
    assert data["provider"] == "gemini"


def test_ai_cloud_fallback_to_local_engine(setup_ai_test_data):
    tok = setup_ai_test_data["vet_tok"]
    admin_tok = setup_ai_test_data["admin_tok"]

    # Admin configures an invalid key to test automatic fallback
    client.put(
        "/api/v1/ai/settings",
        headers={"Authorization": f"Bearer {admin_tok}"},
        json={
            "provider": "gemini",
            "api_key": "invalid_key_to_trigger_fallback_1234",
            "is_enabled": True
        }
    )

    # Vet runs analysis using clinic cloud AI
    res = client.post(
        "/api/v1/ai/analyze-symptoms",
        headers={"Authorization": f"Bearer {tok}"},
        json={
            "species": "سگ",
            "symptoms": ["اسهال خونی", "استفراغ"],
            "provider": "cloud",
        }
    )
    assert res.status_code == 200
    data = res.json()
    # Must successfully return analysis from local fallback
    assert len(data["differential_diagnoses"]) > 0
    assert "Fallback" in data["engine_used"] or "موتور" in data["engine_used"]
