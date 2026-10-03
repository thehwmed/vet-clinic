"""
E2E Live User Simulation Test: All UI features across all 3 roles (Admin, Vet, Pet Owner)
Tests against the live running server (http://localhost:8000) exactly simulating user workflows.
"""

import sys
import uuid
import random
import httpx
from datetime import date, datetime, timedelta, timezone

# Ensure UTF-8 output on Windows console
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

BASE_URL = "http://localhost:8000/api/v1"

PASS_ICON = "  [✓] "
FAIL_ICON = "  [✗] "
STEP_ICON = "\n▶ "
SUB_ICON  = "    • "

class Colors:
    GREEN = "\033[92m"
    RED = "\033[91m"
    BLUE = "\033[94m"
    YELLOW = "\033[93m"
    CYAN = "\033[96m"
    BOLD = "\033[1m"
    RESET = "\033[0m"


def print_header(title: str):
    print(f"\n{Colors.BOLD}{Colors.CYAN}{'='*75}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.CYAN}   {title}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.CYAN}{'='*75}{Colors.RESET}")


def assert_status(response: httpx.Response, expected_status: int, action_name: str):
    if response.status_code == expected_status:
        print(f"{Colors.GREEN}{PASS_ICON}{action_name} (کد: {response.status_code}){Colors.RESET}")
    else:
        print(f"{Colors.RED}{FAIL_ICON}{action_name} - انتظار {expected_status} اما دریافت شد {response.status_code}{Colors.RESET}")
        print(f"      پاسخ: {response.text}")
        raise AssertionError(f"Failed: {action_name}")


def run_live_user_journey():
    client = httpx.Client(base_url=BASE_URL, timeout=15.0)
    rnd_suffix = uuid.uuid4().hex[:6]

    print_header("شروع آزمون عملی و یکپارچه کلینیک دامپزشکی (هر ۳ نقش کاربری)")

    # =========================================================================
    # نقش اول: مدیر سیستم (ADMIN ROLE)
    # =========================================================================
    print_header("بخش ۱: شبیه‌سازی کامل کاربر مدیر سیستم (System Administrator)")

    print(f"{STEP_ICON}۱.۱ ورود به سامانه با اکانت مدیر (Login as Admin)")
    login_res = client.post("/auth/login", json={"email": "admin@vetclinic.com", "password": "Admin123!"})
    assert_status(login_res, 200, "ورود موفق مدیر سیستم")
    admin_data = login_res.json()
    admin_token = admin_data["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    print(f"{SUB_ICON}نقش احراز هویت شده: {admin_data['user']['role']}")
    print(f"{SUB_ICON}نام مدیر: {admin_data['user'].get('first_name', '')} {admin_data['user'].get('last_name', '')}")

    print(f"{STEP_ICON}۱.۲ بررسی و دریافت آمار داشبورد اجرایی مدیر (Admin Dashboard)")
    dash_res = client.get("/dashboard/stats", headers=admin_headers)
    assert_status(dash_res, 200, "دریافت آمار کلی سامانه")
    stats = dash_res.json()["admin_stats"]
    print(f"{SUB_ICON}کل کاربران: {stats['total_users']}")
    print(f"{SUB_ICON}کل دامپزشکان: {stats['total_veterinarians']}")
    print(f"{SUB_ICON}کل مالکان حیوانات: {stats['total_pet_owners']}")
    print(f"{SUB_ICON}کل بیماران (پت‌ها): {stats['total_pets']}")
    print(f"{SUB_ICON}توزیع نوبت‌ها: {stats['appointments_by_status']}")

    print(f"{STEP_ICON}۱.۳ جستجوی زنده و سراسری (Global Live Search)")
    search_res = client.get("/search/global", params={"q": "میلو"}, headers=admin_headers)
    assert_status(search_res, 200, "جستجوی واژه «میلو» در دیتابیس")
    search_data = search_res.json()
    print(f"{SUB_ICON}حیوانات یافته‌شده: {len(search_data['pets'])} مورد")
    print(f"{SUB_ICON}مالکان یافته‌شده: {len(search_data['owners'])} مورد")

    print(f"{STEP_ICON}۱.۴ مدیریت کاربران سیستم (User Management)")
    users_res = client.get("/users", headers=admin_headers)
    assert_status(users_res, 200, "مشاهده فهرست تمامی کاربران")
    users_list = users_res.json()
    print(f"{SUB_ICON}تعداد کل کاربران ثبت‌شده در سیستم: {len(users_list)}")
    target_user = next((u for u in users_list if u['role'] != 'admin'), users_list[0])
    toggle_res = client.put(f"/users/{target_user['id']}/status", json={"is_active": not target_user['is_active']}, headers=admin_headers)
    assert_status(toggle_res, 200, f"تغییر وضعیت فعال/غیرفعال کاربر #{target_user['id']}")
    # بازگردانی وضعیت
    client.put(f"/users/{target_user['id']}/status", json={"is_active": target_user['is_active']}, headers=admin_headers)

    print(f"{STEP_ICON}۱.۵ مدیریت کادر درمانی (Veterinarians Directory)")
    vets_res = client.get("/veterinarians", headers=admin_headers)
    assert_status(vets_res, 200, "دریافت لیست دامپزشکان کلینیک")
    vets_list = vets_res.json()
    active_vet = vets_list[0]
    print(f"{SUB_ICON}دامپزشک منتخب: دکتر {active_vet['first_name']} {active_vet['last_name']} - تخصص: {active_vet['specialty']} (نظام: {active_vet['license_number']})")

    print(f"{STEP_ICON}۱.۶ مدیریت مراجعین و مالکان (Pet Owners Directory)")
    owners_res = client.get("/pet-owners", headers=admin_headers)
    assert_status(owners_res, 200, "دریافت لیست مالکان و مراجعین")
    owners_list = owners_res.json()
    first_owner = owners_list[0]
    other_owner = next((o for o in owners_list if o['phone'] != "09123456789"), owners_list[1])
    print(f"{SUB_ICON}مالک نمونه: {first_owner['first_name']} {first_owner['last_name']} - تلفن: {first_owner['phone']}")

    print(f"{STEP_ICON}۱.۷ مدیریت پرونده بیماران (Pets Management)")
    pets_res = client.get("/pets", headers=admin_headers)
    assert_status(pets_res, 200, "دریافت لیست کلیه بیماران کلینیک")
    pets_list = pets_res.json()
    print(f"{SUB_ICON}تعداد کل پرونده‌های حیوانات: {len(pets_list)}")
    
    # فیلتر گونه‌ها در فرانت‌اند
    dogs_res = client.get("/pets", params={"species": "سگ"}, headers=admin_headers)
    assert_status(dogs_res, 200, "فیلتر اختصاصی گونه سگ")
    print(f"{SUB_ICON}تعداد سگ‌های ثبت‌شده: {len(dogs_res.json())}")

    # ایجاد یک بیمار جدید توسط مدیر برای مالک دیگر (جهت آزمون ایزولاسیون RBAC مراجع)
    new_pet_res = client.post("/pets", json={
        "owner_id": other_owner["id"],
        "name": f"تست_مدیر_{rnd_suffix}",
        "species": "سگ",
        "breed": "هاسکی",
        "gender": "male",
        "birth_date": "2023-05-10",
        "weight": 22.5,
        "notes": "بیمار جدید آزمایشی ایجادشده توسط مدیر"
    }, headers=admin_headers)
    assert_status(new_pet_res, 201, "ثبت بیمار جدید توسط مدیر")
    created_pet = new_pet_res.json()

    print(f"{STEP_ICON}۱.۸ رزرو و مدیریت نوبت‌های درمانی (Appointments Management)")
    # رزرو نوبت جدید با زمان تصادفی جهت اطمینان از عدم تداخل
    admin_appt_date = (date.today() + timedelta(days=random.randint(10, 60))).isoformat()
    admin_appt_time = f"{random.randint(8, 18):02d}:{random.choice(['00', '15', '30', '45'])}"
    appt_res = client.post("/appointments", json={
        "pet_id": created_pet["id"],
        "veterinarian_id": active_vet["id"],
        "appointment_date": admin_appt_date,
        "appointment_time": admin_appt_time,
        "reason": "معاینه عمومی دوره‌ای و چکاپ کامل",
    }, headers=admin_headers)
    assert_status(appt_res, 201, "رزرو نوبت درمانی بدون تداخل")
    created_appt = appt_res.json()

    # تغییر وضعیت نوبت به تأیید شده (Confirmed)
    confirm_res = client.put(f"/appointments/{created_appt['id']}/status", json={"status": "confirmed"}, headers=admin_headers)
    assert_status(confirm_res, 200, "تأیید نوبت درمانی توسط مدیریت")

    # =========================================================================
    # نقش دوم: دامپزشک (VETERINARIAN ROLE)
    # =========================================================================
    print_header("بخش ۲: شبیه‌سازی کاربر دامپزشک (Veterinarian Journey)")

    print(f"{STEP_ICON}۲.۱ ورود به سامانه با اکانت پزشک (Login as Vet)")
    vet_login = client.post("/auth/login", json={"email": "vet@vetclinic.com", "password": "Vet123!"})
    assert_status(vet_login, 200, "ورود موفق دکتر سارا احمدی")
    vet_token = vet_login.json()["access_token"]
    vet_headers = {"Authorization": f"Bearer {vet_token}"}

    print(f"{STEP_ICON}۲.۲ بررسی داشبورد پزشکی و نوبت‌های امروز (Vet Dashboard)")
    vet_dash = client.get("/dashboard/stats", headers=vet_headers)
    assert_status(vet_dash, 200, "دریافت آمار و صف نوبت‌های ویزیت پزشک")
    vet_stats = vet_dash.json()["vet_stats"]
    print(f"{SUB_ICON}کل بیماران تحت درمان این پزشک: {vet_stats['total_treated_pets']}")
    print(f"{SUB_ICON}نوبت‌های درمانی امروز: {len(vet_stats['today_appointments'])} مورد")
    print(f"{SUB_ICON}نوبت‌های پیش‌رو: {len(vet_stats['upcoming_appointments'])} مورد")

    print(f"{STEP_ICON}۲.۳ مشاوره با دستیار هوشمند بالینی دامپزشکی (AI Assistant CDSS)")
    ai_res = client.post("/ai/analyze-symptoms", json={
        "pet_id": created_pet["id"],
        "species": "سگ",
        "symptoms": ["استفراغ مکرر", "اسهال خونی", "بی‌حالی شدید", "تب"],
        "age_months": 5,
        "additional_notes": "توله سگ واکسینه نشده و افت شدید آب بدن دارد.",
        "vital_signs": {"temperature_celsius": 39.8, "heart_rate_bpm": 150}
    }, headers=vet_headers)
    assert_status(ai_res, 200, "استنتاج هوشمند بالینی و استخراج تشخیص‌های افتراقی")
    ai_findings = ai_res.json()
    print(f"{SUB_ICON}سطح تریاژ تعیین‌شده: {ai_findings['triage_level']} (کد هشدار: {ai_findings['triage_color']})")
    print(f"{SUB_ICON}علت تریاژ: {ai_findings['triage_reason']}")
    print(f"{SUB_ICON}تشخیص اول: {ai_findings['differential_diagnoses'][0]['condition_fa']} (احتمال: {ai_findings['differential_diagnoses'][0]['likelihood']})")
    print(f"{SUB_ICON}آزمایش‌های پیشنهادی: {len(ai_findings['recommended_diagnostic_tests'])} مورد")
    print(f"{SUB_ICON}موتور پردازش: {ai_findings['engine_used']}")

    print(f"{STEP_ICON}۲.۴ ثبت پرونده پزشکی الکترونیک EMR با انتقال یافته‌های هوش مصنوعی")
    rec_res = client.post("/medical-records", json={
        "pet_id": created_pet["id"],
        "appointment_id": created_appt["id"],
        "symptoms": "استفراغ مکرر، اسهال خونی، دهیدراتاسیون شدید",
        "diagnosis": ai_findings['differential_diagnoses'][0]['condition_fa'],
        "treatment": "سرم‌تراپی وریدی رینگر، ماروپیتانت ضدتهوع، آنتی‌بیوتیک‌تراپی وسیع‌الطیف و ایزولاسیون",
        "notes": f"سطح تریاژ ارزیابی‌شده توسط دستیار هوشمند: {ai_findings['triage_level']}. نیاز به مانیتورینگ مداوم."
    }, headers=vet_headers)
    assert_status(rec_res, 201, "ثبت موفقیت‌آمیز پرونده پزشکی الکترونیک")
    created_rec = rec_res.json()
    print(f"{SUB_ICON}شناسه پرونده بالینی: #{created_rec['id']}")

    print(f"{STEP_ICON}۲.۵ تجویز نسخه دارویی متصل به پرونده (Prescription Issuance)")
    rx_res = client.post("/prescriptions", json={
        "medical_record_id": created_rec["id"],
        "medicine_name": "شربت مترونیدازول و ویال ماروپیتانت",
        "dosage": "۱۰ میلی‌گرم به ازای هر کیلوگرم وزن",
        "frequency": "هر ۱۲ ساعت",
        "duration": "۷ روز متوالی",
        "instructions": "همراه با سرم تزریق شود و در صورت تهوع خوراکی داده نشود."
    }, headers=vet_headers)
    assert_status(rx_res, 201, "صدور و ثبت الکترونیکی نسخه دارویی")
    created_rx = rx_res.json()
    print(f"{SUB_ICON}داروی تجویزی: {created_rx['medicine_name']}")

    print(f"{STEP_ICON}۲.۶ ثبت واکسیناسیون بیمار (Vaccination Entry)")
    vac_res = client.post("/vaccinations", json={
        "pet_id": created_pet["id"],
        "vaccine_name": "واکسن چندگانه DHPPi سگ",
        "vaccination_date": date.today().isoformat(),
        "next_due_date": (date.today() + timedelta(days=365)).isoformat(),
        "notes": "دوز یادآور سالانه با موفقیت تزریق شد."
    }, headers=vet_headers)
    assert_status(vac_res, 201, "ثبت واکسیناسیون و محاسبه پویای وضعیت چرخه حیات")
    created_vac = vac_res.json()
    print(f"{SUB_ICON}وضعیت پویای واکسن: {created_vac['status']} (معتبر و تکمیل‌شده)")

    print(f"{STEP_ICON}۲.۷ آزمون کنترل دسترسی RBAC (پزشک نباید به مدیریت کاربران دسترسی داشته باشد)")
    vet_forbidden = client.get("/users", headers=vet_headers)
    assert_status(vet_forbidden, 403, "بررسی منع دسترسی پزشک به بخش کاربران (403 Forbidden)")

    # =========================================================================
    # نقش سوم: مالک حیوان خانگی (PET OWNER ROLE)
    # =========================================================================
    print_header("بخش ۳: شبیه‌سازی کاربر صاحب حیوان خانگی (Pet Owner Journey)")

    print(f"{STEP_ICON}۳.۱ ورود به سامانه با اکانت مراجع (Login as Pet Owner)")
    owner_login = client.post("/auth/login", json={"email": "owner@vetclinic.com", "password": "Owner123!"})
    assert_status(owner_login, 200, "ورود موفق آقای علی حسینی (صاحب حیوان)")
    owner_token = owner_login.json()["access_token"]
    owner_headers = {"Authorization": f"Bearer {owner_token}"}

    print(f"{STEP_ICON}۳.۲ بررسی داشبورد اختصاصی مراجع (Pet Owner Dashboard)")
    owner_dash = client.get("/dashboard/stats", headers=owner_headers)
    assert_status(owner_dash, 200, "دریافت اطلاعات پرونده مراجع")
    owner_stats = owner_dash.json()["owner_stats"]
    print(f"{SUB_ICON}خوش‌آمدگویی: {owner_stats['owner_name']}")
    print(f"{SUB_ICON}تعداد حیوانات من: {len(owner_stats['my_pets'])} پت")
    print(f"{SUB_ICON}خلاصه واکسن‌ها: {owner_stats['vaccination_summary']}")

    print(f"{STEP_ICON}۳.۳ ثبت حیوان خانگی جدید توسط مالک (Register New Pet)")
    owner_new_pet = client.post("/pets", json={
        "name": f"تدی_{rnd_suffix}",
        "species": "گربه",
        "breed": "بریتیش شورت‌هیر",
        "gender": "female",
        "birth_date": "2023-11-20",
        "weight": 3.8,
        "notes": "گربه خانگی واکسینه‌شده آرام"
    }, headers=owner_headers)
    assert_status(owner_new_pet, 201, "ثبت بیمار جدید در حساب مالک")
    owner_pet_data = owner_new_pet.json()
    print(f"{SUB_ICON}حیوان ثبت‌شده: {owner_pet_data['name']} ({owner_pet_data['species']})")

    print(f"{STEP_ICON}۳.۴ رزرو آنلاین نوبت ویزیت توسط مالک (Book Appointment)")
    owner_appt_date = (date.today() + timedelta(days=random.randint(70, 150))).isoformat()
    owner_appt_time = f"{random.randint(8, 18):02d}:{random.choice(['00', '15', '30', '45'])}"
    owner_appt_res = client.post("/appointments", json={
        "pet_id": owner_pet_data["id"],
        "veterinarian_id": active_vet["id"],
        "appointment_date": owner_appt_date,
        "appointment_time": owner_appt_time,
        "reason": "کوتاهی ناخن و بررسی بهداشت دندان",
    }, headers=owner_headers)
    assert_status(owner_appt_res, 201, "رزرو موفق نوبت درمانی توسط مراجع")
    owner_appt = owner_appt_res.json()
    print(f"{SUB_ICON}وضعیت اولیه نوبت: {owner_appt['status']} (در انتظار بررسی)")

    print(f"{STEP_ICON}۳.۵ لغو اختیاری نوبت توسط مالک (Cancel Own Appointment)")
    cancel_res = client.put(f"/appointments/{owner_appt['id']}/status", json={"status": "cancelled"}, headers=owner_headers)
    assert_status(cancel_res, 200, "لغو نوبت توسط مالک با موفقیت انجام شد")
    print(f"{SUB_ICON}وضعیت جدید نوبت: {cancel_res.json()['status']}")

    print(f"{STEP_ICON}۳.۶ مشاهده سوابق سلامت و نسخه‌های حیوانات خود")
    owner_pets = client.get("/pets", headers=owner_headers)
    assert_status(owner_pets, 200, "مشاهده فهرست حیوانات سرپرستی‌شده")
    
    owner_vacs = client.get("/vaccinations", params={"pet_id": owner_pet_data["id"]}, headers=owner_headers)
    assert_status(owner_vacs, 200, "مشاهده شناسنامه واکسیناسیون پت")

    print(f"{STEP_ICON}۳.۷ استفاده مراجع از دستیار هوشمند تریاژ علائم (Pet Owner Triage)")
    owner_ai = client.post("/ai/analyze-symptoms", json={
        "pet_id": owner_pet_data["id"],
        "species": "گربه",
        "symptoms": ["عطسه", "ترشحات چشم"],
        "additional_notes": "گربه کمی عطسه می‌کند ولی بازیگوش است."
    }, headers=owner_headers)
    assert_status(owner_ai, 200, "ارزیابی تریاژ علائم توسط مراجع")
    print(f"{SUB_ICON}نتیجه تریاژ مراجع: سطح {owner_ai.json()['triage_level']} - {owner_ai.json()['triage_reason']}")

    print(f"{STEP_ICON}۳.۸ آزمون‌های امنیتی و تفکیک دسترسی RBAC مراجع")
    # ۱. مراجع نباید بتواند نسخه صادر کند
    owner_rx_forbidden = client.post("/prescriptions", json={
        "medical_record_id": created_rec["id"],
        "medicine_name": "داروی غیرمجاز",
        "dosage": "1",
        "frequency": "1",
        "duration": "1"
    }, headers=owner_headers)
    assert_status(owner_rx_forbidden, 403, "منع صدور نسخه توسط صاحب حیوان (403 Forbidden)")

    # ۲. مراجع نباید بتواند پرونده پزشکی EMR ایجاد کند
    owner_emr_forbidden = client.post("/medical-records", json={
        "pet_id": owner_pet_data["id"],
        "symptoms": "تست",
        "diagnosis": "تست",
        "treatment": "تست"
    }, headers=owner_headers)
    assert_status(owner_emr_forbidden, 403, "منع ایجاد پرونده پزشکی توسط مراجع (403 Forbidden)")

    # ۳. مراجع نباید به حیوان دیگران دسترسی داشته باشد
    other_pet_forbidden = client.get(f"/pets/{created_pet['id']}", headers=owner_headers)
    assert_status(other_pet_forbidden, 403, "منع دسترسی مراجع به پرونده حیوان دیگران (403 Forbidden)")

    # ۴. مراجع نباید به لیست همه کاربران دسترسی داشته باشد
    owner_users_forbidden = client.get("/users", headers=owner_headers)
    assert_status(owner_users_forbidden, 403, "منع دسترسی مراجع به مدیریت کاربران (403 Forbidden)")

    # =========================================================================
    # پاکسازی نهایی (Clean up)
    # =========================================================================
    print(f"{STEP_ICON}۴. پاکسازی رکوردهای آزمایشی ایجادشده در سناریو")
    del_res = client.delete(f"/pets/{owner_pet_data['id']}", headers=owner_headers)
    assert_status(del_res, 200, "حذف پت آزمایشی مراجع")

    del_admin_pet = client.delete(f"/pets/{created_pet['id']}", headers=admin_headers)
    assert_status(del_admin_pet, 400, "تأیید قانون حفاظت از سوابق پزشکی (منع حذف حیوانی که پرونده بالینی EMR دارد)")
    print(f"{SUB_ICON}پیام محافظت پزشکی دیتابیس: {del_admin_pet.json()['detail']}")

    print_header("نتیجه آزمون عملی: تمامی بخش‌ها و گزینه‌های کاربری با موفقیت ۱۰۰٪ تست و تأیید شدند!")


if __name__ == "__main__":
    try:
        run_live_user_journey()
    except Exception as e:
        print(f"\n{Colors.RED}[!] خطا در اجرای سناریوی تست: {e}{Colors.RESET}")
        sys.exit(1)
