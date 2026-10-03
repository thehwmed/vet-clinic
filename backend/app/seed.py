# اسکریپت ساخت داده‌های اولیه کلینیک دامپزشکی (داده‌های تستی و فارسی پروژه)
import sys
from datetime import date, time, timedelta, datetime, timezone
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.database.database import SessionLocal, engine
from app.database.base import Base
from app.models.user import User, UserRole, PetOwner, Veterinarian
from app.models.pet import Pet, PetGender
from app.models.appointment import Appointment, AppointmentStatus
from app.models.medical_record import MedicalRecord
from app.models.vaccination import Vaccination
from app.models.prescription import Prescription
from app.core.security import get_password_hash

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass


def purge_database(db: Session):
    # پاکسازی تمام جدول‌های دیتابیس و ریست کردن آیدی‌ها به ۱
    print("[INFO] Purging existing database tables and restarting identity sequences...")
    truncate_sql = text("""
        TRUNCATE TABLE 
            prescriptions,
            vaccinations,
            medical_records,
            appointments,
            pets,
            pet_owners,
            veterinarians,
            users
        RESTART IDENTITY CASCADE;
    """)
    db.execute(truncate_sql)
    db.commit()
    print("  [✓] Database tables successfully purged and identity counters reset.")


def seed_database(purge: bool = True):
    db: Session = SessionLocal()
    print("[INFO] Starting Persian database seeding with authentic Iranian clinical data...")

    try:
        if purge:
            purge_database(db)

        # 1. Admin Account
        admin = User(
            email="admin@vetclinic.com",
            password_hash=get_password_hash("Admin123!"),
            role=UserRole.ADMIN.value,
            is_active=True,
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
        print("  [+] Created Admin: admin@vetclinic.com / Admin123! (مدیر ارشد سامانه)")

        # 2. Veterinarians (کادر درمانی و متخصصین دامپزشکی)
        # Vet 1: Dr. Sara Ahmadi (vet@vetclinic.com)
        vet_user1 = User(
            email="vet@vetclinic.com",
            password_hash=get_password_hash("Vet123!"),
            role=UserRole.VETERINARIAN.value,
            is_active=True,
        )
        db.add(vet_user1)
        db.commit()
        db.refresh(vet_user1)

        vet1 = Veterinarian(
            user_id=vet_user1.id,
            first_name="سارا",
            last_name="احمدی",
            phone="09121112233",
            specialty="جراحی بافت نرم و ارتوپدی حیوانات خانگی",
            license_number="د-۹۸۲۱",
        )
        db.add(vet1)

        # Vet 2: Dr. Arash Karimi (dr.karimi@vetclinic.com)
        vet_user2 = User(
            email="dr.karimi@vetclinic.com",
            password_hash=get_password_hash("Vet123!"),
            role=UserRole.VETERINARIAN.value,
            is_active=True,
        )
        db.add(vet_user2)
        db.commit()
        db.refresh(vet_user2)

        vet2 = Veterinarian(
            user_id=vet_user2.id,
            first_name="آرش",
            last_name="کریمی",
            phone="09124445566",
            specialty="طب داخلی، سونوگرافی و بیماری‌های قلبی",
            license_number="د-۵۵۴۴",
        )
        db.add(vet2)

        # Vet 3: Dr. Parisa Naderi (dr.naderi@vetclinic.com)
        vet_user3 = User(
            email="dr.naderi@vetclinic.com",
            password_hash=get_password_hash("Vet123!"),
            role=UserRole.VETERINARIAN.value,
            is_active=True,
        )
        db.add(vet_user3)
        db.commit()
        db.refresh(vet_user3)

        vet3 = Veterinarian(
            user_id=vet_user3.id,
            first_name="پریسا",
            last_name="نادری",
            phone="09123337788",
            specialty="بیماری‌های اختصاصی گربه‌سانان و دندان‌پزشکی",
            license_number="د-۷۷۳۳",
        )
        db.add(vet3)
        db.commit()
        db.refresh(vet1)
        db.refresh(vet2)
        db.refresh(vet3)
        print("  [+] Created 3 Veterinarians (دکتر سارا احمدی، دکتر آرش کریمی، دکتر پریسا نادری)")

        # 3. Pet Owners (سرپرستان و مالکان حیوانات)
        # Owner 1: Ali Hosseini (owner@vetclinic.com)
        owner_user1 = User(
            email="owner@vetclinic.com",
            password_hash=get_password_hash("Owner123!"),
            role=UserRole.PET_OWNER.value,
            is_active=True,
        )
        db.add(owner_user1)
        db.commit()
        db.refresh(owner_user1)

        owner1 = PetOwner(
            user_id=owner_user1.id,
            first_name="علی",
            last_name="حسینی",
            phone="09123456789",
            address="تهران، خیابان ولیعصر، بالاتر از میدان ونک، بن‌بست شقایق، پلاک ۱۲",
        )
        db.add(owner1)

        # Owner 2: Maryam Rezaei (maryam@vetclinic.com)
        owner_user2 = User(
            email="maryam@vetclinic.com",
            password_hash=get_password_hash("Owner123!"),
            role=UserRole.PET_OWNER.value,
            is_active=True,
        )
        db.add(owner_user2)
        db.commit()
        db.refresh(owner_user2)

        owner2 = PetOwner(
            user_id=owner_user2.id,
            first_name="مریم",
            last_name="رضایی",
            phone="09128889900",
            address="تهران، سعادت‌آباد، میدان کاج، خیابان سرو غربی، پلاک ۴۵",
        )
        db.add(owner2)

        # Owner 3: Reza Kazemi (reza@vetclinic.com)
        owner_user3 = User(
            email="reza@vetclinic.com",
            password_hash=get_password_hash("Owner123!"),
            role=UserRole.PET_OWNER.value,
            is_active=True,
        )
        db.add(owner_user3)
        db.commit()
        db.refresh(owner_user3)

        owner3 = PetOwner(
            user_id=owner_user3.id,
            first_name="رضا",
            last_name="کاظمی",
            phone="09127778899",
            address="تهران، شهرک غرب، بلوار فرحزادی، خیابان حافظی، پلاک ۸",
        )
        db.add(owner3)

        # Owner 4: Elnaz Sharifi (elnaz@vetclinic.com)
        owner_user4 = User(
            email="elnaz@vetclinic.com",
            password_hash=get_password_hash("Owner123!"),
            role=UserRole.PET_OWNER.value,
            is_active=True,
        )
        db.add(owner_user4)
        db.commit()
        db.refresh(owner_user4)

        owner4 = PetOwner(
            user_id=owner_user4.id,
            first_name="الناز",
            last_name="شریفی",
            phone="09125551234",
            address="تهران، پاسداران، بوستان دوم، کوچه نسترن، پلاک ۲۱",
        )
        db.add(owner4)

        db.commit()
        db.refresh(owner1)
        db.refresh(owner2)
        db.refresh(owner3)
        db.refresh(owner4)
        print("  [+] Created 4 Pet Owners (علی حسینی، مریم رضایی، رضا کاظمی، الناز شریفی)")

        # 4. Pets (پرونده حیوانات خانگی با مشخصات دقیق فارسی)
        today = date.today()

        # Pets for Ali Hosseini (owner1)
        pet_milo = Pet(
            owner_id=owner1.id,
            name="میلو",
            species="سگ",
            breed="گلدن رتریور",
            gender=PetGender.MALE.value,
            birth_date=today - timedelta(days=365 * 3),
            weight=29.5,
            notes="بسیار مهربان، اجتماعی و بازیگوش. حساسیت خفیف فصلی و به پروتئین مرغ.",
        )
        pet_barfi = Pet(
            owner_id=owner1.id,
            name="برفی",
            species="گربه",
            breed="پرشین سوپرفلت",
            gender=PetGender.FEMALE.value,
            birth_date=today - timedelta(days=365 * 2),
            weight=4.1,
            notes="گربه خانگی سفید با موهای بلند و ابریشمی. نیازمند نظافت روزانه دور چشم.",
        )
        pet_teddi = Pet(
            owner_id=owner1.id,
            name="تدی",
            species="سگ",
            breed="پامرانین خرسی",
            gender=PetGender.MALE.value,
            birth_date=today - timedelta(days=365 * 1),
            weight=3.2,
            notes="پرانرژی و پرجنب‌وجوش. واکسیناسیون دوره‌ای کاملاً به‌موقع انجام می‌شود.",
        )

        # Pets for Maryam Rezaei (owner2)
        pet_fandogh = Pet(
            owner_id=owner2.id,
            name="فندق",
            species="سگ",
            breed="شیتزو تریر",
            gender=PetGender.FEMALE.value,
            birth_date=today - timedelta(days=365 * 4),
            weight=5.5,
            notes="سگ آرام و آموزش‌دیده آپارتمانی. حساسیت به هوای گرم.",
        )
        pet_tala = Pet(
            owner_id=owner2.id,
            name="طلا",
            species="پرنده",
            breed="طوطی خاکستری (کاسکو)",
            gender=PetGender.FEMALE.value,
            birth_date=today - timedelta(days=365 * 5),
            weight=0.45,
            notes="کاسکو سخنگو با هوش بالا. تغذیه با پلت تخصصی و میوه تازه.",
        )

        # Pets for Reza Kazemi (owner3)
        pet_simba = Pet(
            owner_id=owner3.id,
            name="سیمبا",
            species="گربه",
            breed="بریتیش شورت‌هیر طلایی",
            gender=PetGender.MALE.value,
            birth_date=today - timedelta(days=int(365 * 2.5)),
            weight=5.2,
            notes="گربه آرام با اشتهای بالا. وضعیت سلامت دندان‌ها رضایت‌بخش است.",
        )
        pet_max = Pet(
            owner_id=owner3.id,
            name="مکس",
            species="سگ",
            breed="ژرمن شپرد شولاین",
            gender=PetGender.MALE.value,
            birth_date=today - timedelta(days=int(365 * 3.5)),
            weight=35.0,
            notes="سگ نگهبان اصیل، هوشیار با فعالیت بدنی روزانه دو ساعت.",
        )

        # Pets for Elnaz Sharifi (owner4)
        pet_pashmak = Pet(
            owner_id=owner4.id,
            name="پشمک",
            species="خرگوش",
            breed="لوپ هلندی گوش‌افتاده",
            gender=PetGender.MALE.value,
            birth_date=today - timedelta(days=int(365 * 1.5)),
            weight=1.8,
            notes="خرگوش خانگی گیاه‌خوار، مصرف مداوم یونجه تیموتی و علوفه تازه.",
        )

        db.add_all([pet_milo, pet_barfi, pet_teddi, pet_fandogh, pet_tala, pet_simba, pet_max, pet_pashmak])
        db.commit()
        for p in [pet_milo, pet_barfi, pet_teddi, pet_fandogh, pet_tala, pet_simba, pet_max, pet_pashmak]:
            db.refresh(p)
        print("  [+] Created 8 Persian Pets (میلو، برفی، تدی، فندق، طلا، سیمبا، مکس، پشمک)")

        # 5. Appointments (نوبت‌های درمانگاهی در وضعیت‌های گوناگون)
        # Appt 1: Confirmed tomorrow for Milo with Dr. Sara Ahmadi
        app1 = Appointment(
            pet_id=pet_milo.id,
            veterinarian_id=vet1.id,
            appointment_date=today + timedelta(days=1),
            appointment_time=time(10, 0),
            reason="چکاپ دوره‌ای جامع، بررسی سلامت مفاصل و واکسیناسیون سالیانه",
            status=AppointmentStatus.CONFIRMED.value,
            notes="نوبت اول وقت صبحگاهی به درخواست سرپرست هماهنگ گردید.",
        )

        # Appt 2: Pending in 4 days for Barfi with Dr. Parisa Naderi
        app2 = Appointment(
            pet_id=pet_barfi.id,
            veterinarian_id=vet3.id,
            appointment_date=today + timedelta(days=4),
            appointment_time=time(16, 30),
            reason="بررسی ترشحات چشمی و مشاوره تغذیه گربه پرشین",
            status=AppointmentStatus.PENDING.value,
            notes="در انتظار تأیید نهایی منشی کلینیک. لطفاً پیش از معاینه ناشتا نباشد.",
        )

        # Appt 3: Completed yesterday for Max with Dr. Sara Ahmadi
        app3 = Appointment(
            pet_id=pet_max.id,
            veterinarian_id=vet1.id,
            appointment_date=today - timedelta(days=1),
            appointment_time=time(11, 0),
            reason="معاینه تخصصی لنگش پای چپ پس از پرش در پارک",
            status=AppointmentStatus.COMPLETED.value,
            notes="معاینه کامل ارتوپدی و گرافی رادیولوژی اندام خلفی انجام گرفت.",
        )

        # Appt 4: Completed 6 days ago for Simba with Dr. Arash Karimi
        app4 = Appointment(
            pet_id=pet_simba.id,
            veterinarian_id=vet2.id,
            appointment_date=today - timedelta(days=6),
            appointment_time=time(15, 0),
            reason="سونوگرافی شکمی و چکاپ سلامت دستگاه ادراری",
            status=AppointmentStatus.COMPLETED.value,
            notes="سونوگرافی داپلر با موفقیت انجام شد و مثانه و کلیه‌ها بررسی گردیدند.",
        )

        # Appt 5: Confirmed 10 days later for Fandogh with Dr. Arash Karimi
        app5 = Appointment(
            pet_id=pet_fandogh.id,
            veterinarian_id=vet2.id,
            appointment_date=today + timedelta(days=10),
            appointment_time=time(17, 0),
            reason="جرم‌گیری اولتراسونیک دندان‌ها و شستشوی تخصصی گوش",
            status=AppointmentStatus.CONFIRMED.value,
            notes="رضایت‌نامه بیهوشی استنشاقی پیش از اقدام اخذ خواهد شد.",
        )

        db.add_all([app1, app2, app3, app4, app5])
        db.commit()
        for a in [app1, app2, app3, app4, app5]:
            db.refresh(a)
        print("  [+] Created 5 Persian Appointments (تأییدشده، در انتظار، تکمیل‌شده)")

        # 6. Medical Records (پرونده‌های بالینی الکترونیک EMR)
        # Record 1: For Max (app3)
        rec1 = MedicalRecord(
            pet_id=pet_max.id,
            veterinarian_id=vet1.id,
            appointment_id=app3.id,
            visit_date=datetime.now(timezone.utc) - timedelta(days=1),
            symptoms="لنگش حاد پای چپ، عدم تحمل وزن روی اندام خلفی، درد موضعی در لمس مفصل زانو (Stifle Joint).",
            diagnosis="کشیدگی درجه یک تاندون و بافت همبند مفصل زانوی چپ (Mild Stifle Strain). رباط صلیبی قدامی (ACL) سالم ارزیابی شد.",
            treatment="استفاده از کمپرس سرد موضعی به مدت ۱۵ دقیقه دو بار در روز تا ۴۸ ساعت. استراحت مطلق در فضای محدود به مدت یک هفته. دوره دارویی ضدالتهاب غیراستروئیدی.",
            notes="بیمار حین معاینه همکاری مناسبی داشت. در صورت عدم بهبودی پس از یک هفته جهت گرافی تشخیصی تکمیلی مراجعه شود.",
        )

        # Record 2: For Simba (app4)
        rec2 = MedicalRecord(
            pet_id=pet_simba.id,
            veterinarian_id=vet2.id,
            appointment_id=app4.id,
            visit_date=datetime.now(timezone.utc) - timedelta(days=6),
            symptoms="تکرر ادرار خفیف، دفع ادرار خارج از جعبه خاک، لیسیدن مکرر ناحیه پرینه.",
            diagnosis="سندرم اورولوژیک گربه‌سانان (Feline Idiopathic Cystitis - FIC). سنگ یا رسوب انسدادی در تصویربرداری سونوگرافی مشاهده نشد.",
            treatment="افزایش دسترسی به منابع آب جاری و تازه، تغییر رژیم غذایی به غذای درمانی هیلز c/d، کنترل استرس‌های محیطی و مصرف کپسول سیستیدین.",
            notes="پاسخ به درمان اولیه بسیار مثبت بوده و علائم بالینی به شکل چشمگیری فروکش کرده است.",
        )

        db.add_all([rec1, rec2])
        db.commit()
        db.refresh(rec1)
        db.refresh(rec2)
        print("  [+] Created 2 EMR Medical Records with comprehensive Persian clinical details")

        # 7. Prescriptions (نسخه‌های دارویی الکترونیک متصل به پرونده)
        # Prescriptions for Max (rec1)
        rx1 = Prescription(
            medical_record_id=rec1.id,
            medicine_name="شربت ضدالتهاب ملوکسیکام (Meloxicam 1.5mg/ml)",
            dosage="۰.۱ میلی‌گرم به ازای هر کیلوگرم (۳.۵ میلی‌لیتر)",
            frequency="روزی یک‌بار همراه با غذا",
            duration="۷ روز",
            instructions="قبل از مصرف خوب تکان داده شود. حتماً همراه با وعده غذای تر صبحگاهی داده شود و در صورت بروز استفراغ قطع گردد.",
        )
        rx2 = Prescription(
            medical_record_id=rec1.id,
            medicine_name="قرص غضروف‌ساز و تقویت مفاصل (Cosequin Joint Chewable)",
            dosage="۲ عدد قرص جویدنی خوش‌طعم",
            frequency="روزی یک‌بار",
            duration="۳۰ روز",
            instructions="به عنوان تشویقی صبحگاهی جهت تسریع در ترمیم غضروف مفصلی آسیب‌دیده مصرف شود.",
        )

        # Prescription for Simba (rec2)
        rx3 = Prescription(
            medical_record_id=rec2.id,
            medicine_name="کپسول محافظت از مخاط مثانه سیستیدین (Cystophan For Cats)",
            dosage="۱ عدد کپسول بازشده روی غذا",
            frequency="روزی یک‌بار",
            duration="۱۴ روز",
            instructions="پودر داخل کپسول با مقداری غذای تر لذیذ یا تشویقی مایع مخلوط شده و به گربه داده شود.",
        )

        db.add_all([rx1, rx2, rx3])
        db.commit()
        print("  [+] Created 3 Persian Prescriptions linked to EMR records")

        # 8. Vaccinations (شناسنامه واکسیناسیون با وضعیت‌های پویا: معتبر، نزدیک موعد، منقضی‌شده)
        # Milo (Dog - Ali Hosseini) -> Completed
        vac1 = Vaccination(
            pet_id=pet_milo.id,
            veterinarian_id=vet1.id,
            vaccine_name="واکسن هاری سه‌ساله سگ (Rabies Core Vaccine)",
            vaccination_date=today - timedelta(days=180),
            next_due_date=today + timedelta(days=185),
            notes="تزریق زیرجلدی در اندام خلفی راست. بدون هیچ‌گونه عوارض آلرژیک. شماره بچ: RB-9821.",
        )

        # Milo (Dog - Ali Hosseini) -> Upcoming
        vac2 = Vaccination(
            pet_id=pet_milo.id,
            veterinarian_id=vet1.id,
            vaccine_name="واکسن چندگانه محافظتی سگ (DHPP Booster)",
            vaccination_date=today - timedelta(days=350),
            next_due_date=today + timedelta(days=15),
            notes="یادآور سالیانه جهت محافظت در برابر دیستمپر و پاروویروس (نزدیک به زمان مراجعه).",
        )

        # Barfi (Cat - Ali Hosseini) -> Overdue
        vac3 = Vaccination(
            pet_id=pet_barfi.id,
            veterinarian_id=vet3.id,
            vaccine_name="واکسن سه‌گانه اختصاصی گربه (FVRCP Core)",
            vaccination_date=today - timedelta(days=410),
            next_due_date=today - timedelta(days=45),
            notes="موعد دوز یادآور ۴۵ روز گذشته است؛ هماهنگی نوبت فوری با مالک الزامی است.",
        )

        # Teddi (Dog - Ali Hosseini) -> Completed
        vac4 = Vaccination(
            pet_id=pet_teddi.id,
            veterinarian_id=vet1.id,
            vaccine_name="واکسن چندگانه و هاری سگ (Vanguard Plus 5)",
            vaccination_date=today - timedelta(days=60),
            next_due_date=today + timedelta(days=305),
            notes="تزریق با موفقیت انجام شد. تیتر آنتی‌بادی ایمن گزارش گردید.",
        )

        # Simba (Cat - Reza Kazemi) -> Completed
        vac5 = Vaccination(
            pet_id=pet_simba.id,
            veterinarian_id=vet3.id,
            vaccine_name="واکسن لوسمی گربه‌سانان (FeLV Vaccine)",
            vaccination_date=today - timedelta(days=90),
            next_due_date=today + timedelta(days=275),
            notes="کیت تشخیصی منفی قبل از واکسیناسیون ثبت گردید. وضعیت بالینی کاملاً طبیعی.",
        )

        db.add_all([vac1, vac2, vac3, vac4, vac5])
        db.commit()
        print("  [+] Created 5 Persian Vaccinations (Completed, Upcoming, Overdue)")

        print("\n[OK] Persian Database Seeding Completed Successfully!")
        print("==========================================================================")
        print("  نقش کاربری       ایمیل ورود                     رمز عبور     نام و مشخصات")
        print("==========================================================================")
        print("  مدیر کلینیک      admin@vetclinic.com            Admin123!    مدیر ارشد سامانه")
        print("  دامپزشک          vet@vetclinic.com              Vet123!      دکتر سارا احمدی (جراحی و ارتوپدی)")
        print("  دامپزشک          dr.karimi@vetclinic.com        Vet123!      دکتر آرش کریمی (داخلی و سونوگرافی)")
        print("  دامپزشک          dr.naderi@vetclinic.com        Vet123!      دکتر پریسا نادری (گربه‌سانان و دندان)")
        print("  صاحب حیوان       owner@vetclinic.com            Owner123!    علی حسینی (میلو، برفی، تدی)")
        print("  صاحب حیوان       maryam@vetclinic.com           Owner123!    مریم رضایی (فندق، طلا)")
        print("  صاحب حیوان       reza@vetclinic.com             Owner123!    رضا کاظمی (سیمبا، مکس)")
        print("  صاحب حیوان       elnaz@vetclinic.com            Owner123!    الناز شریفی (پشمک)")
        print("==========================================================================")

    except Exception as e:
        db.rollback()
        print(f"[ERROR] during seeding: {e}")
        raise e
    finally:
        db.close()


if __name__ == "__main__":
    seed_database(purge=True)
