# سیستم خبره ساده برای پردازش و تریاژ اولیه علائم بیماری حیوانات خانگی (Rule-Based)
# بر اساس علائم، سن و نشانه‌های خطر، بیماری‌های احتمالی و آزمایش‌های پیشنهادی رو مشخص می‌کنه

from typing import List, Dict, Any, Optional
from datetime import datetime, timezone
from app.schemas.ai import (
    SymptomAnalysisRequest,
    SymptomAnalysisResponse,
    DifferentialDiagnosisItem,
    CommonSymptomsResponse,
)


class VeterinaryAIService:
    # پایگاه دانش بیماری‌ها و علائم متناظر (Knowledge Base)
    KNOWLEDGE_BASE: List[Dict[str, Any]] = [
        # --- سگ (Canine) ---
        {
            "id": "canine_parvo",
            "species": ["dog", "canine", "سگ"],
            "condition_fa": "عفونت پاروویروس حاد (Canine Parvovirus)",
            "condition_en": "Acute Canine Parvoviral Enteritis",
            "keywords": ["اسهال خونی", "استفراغ", "بی‌حالی", "تب", "بی‌اشتهایی", "دهیدراتاسیون", "کم‌آبی", "بوی تعفن مدفوع"],
            "red_flags": ["اسهال خونی جهنده", "شوک هیپوولمیک و دهیدراتاسیون شدید", "بی‌حالی مفرط و افت دما"],
            "age_risk_months": (1, 18),
            "base_weight": 0.9,
            "triage": "اورژانسی",
            "recommended_tests": [
                "تست سریع آنتی‌ژن پاروو (CPV Ag Rapid Kit)",
                "شمارش کامل سلول‌های خون (CBC) جهت ارزیابی لکوپنی و پان‌سیتوپنی",
                "پنل الکترولیت‌های سرم (سدیم، پتاسیم، کلر)",
                "سنجش قند خون (گلوکز) جهت پایش هیپوگلیسمی",
            ],
            "immediate_actions": [
                "ایزولاسیون کامل بیمار جهت پیشگیری از سرایت به سایر حیوانات",
                "مایع‌درمانی وریدی کریستالوئیدی با سرعت تنظیم‌شده",
                "پرهیز کامل از هرگونه خوراک یا داروی خوراکی (NPO)",
                "شروع آنتی‌بیوتیک‌های وسیع‌الطیف وریدی و داروی ضدتهوع (مانند ماروپیتانت)",
            ],
            "description": "انترواسید حاد ناشی از تخریب پرزهای روده باریک و سرکوب مغز استخوان؛ به ویژه در توله‌های واکسینه‌نشده بسیار شایع و مرگبار است.",
        },
        {
            "id": "canine_gdv",
            "species": ["dog", "canine", "سگ"],
            "condition_fa": "اتساع و پیچ‌خوردگی حاد معده (GDV / Bloat)",
            "condition_en": "Gastric Dilatation-Volvulus",
            "keywords": ["اتساع شکم", "تورم شکم", "تلاش ناموفق برای استفراغ", "عق زدن", "له‌له زدن", "بی‌قراری", "بزاق زیاد", "ضعف شدید"],
            "red_flags": ["عق زدن مکرر بدون خروج محتویات", "اتساع طبل‌مانند و سریع شکم", "مخاطات رنگ‌پریده و ضربان قلب بسیار تند (تاکی‌کاردی)"],
            "age_risk_months": (12, 240),
            "base_weight": 0.95,
            "triage": "اورژانسی",
            "recommended_tests": [
                "رادیوگرافی اورژانسی شکم در نمای جانبی راست (Right Lateral Abdominal X-Ray - نمای Double Bubble)",
                "نوار قلب (ECG) جهت پایش آریتمی‌های بطنی (VPC)",
                "سنجش سطح لاکتات خون جهت ارزیابی نکروز جدار معده",
                "بررسی گازهای خون و هماتوکریت (PCV/TP)",
            ],
            "immediate_actions": [
                "فشارزدایی فوری اورژانسی معده از طریق سوند معده یا تروکار گذاری پوستی (Trocarization)",
                "برقراری دو رگ محیطی با آنژیوکت با قطر بزرگ و تزریق سریع مایعات شوک",
                "آماده‌سازی فوری اتاق عمل جراحی برای گاستروپکسی و در صورت لزوم اسپلنکتومی",
            ],
            "description": "اورژانس حاد جراحی ناشی از چرخش معده به دور محور مزانتریک که منجر به انسداد عروقی و ایسکمی شدید بافت معده می‌گردد.",
        },
        {
            "id": "canine_foreign_body",
            "species": ["dog", "canine", "سگ"],
            "condition_fa": "انسداد دستگاه گوارش ناشی از جسم خارجی",
            "condition_en": "Gastrointestinal Foreign Body Obstruction",
            "keywords": ["استفراغ مکرر", "عدم تحمل آب", "درد شکم", "یبوست", "بی‌اشتهایی", "قوز کردن", "امتناع از غذا"],
            "red_flags": ["استفراغ مداوم حتی پس از مصرف آب", "درد حاد و گاردینگ شدید شکم", "تب و نشانه‌های پریتونیت"],
            "base_weight": 0.85,
            "triage": "اورژانسی",
            "recommended_tests": [
                "رادیوگرافی ساده و کنتراست روده و معده",
                "سونوگرافی دقیق شکمی جهت مشاهده جسم خارجی یا لایه‌های هیپراکوئیک",
                "شمارش سلول‌های خون (CBC) و پروفایل بیوشیمیایی",
            ],
            "immediate_actions": [
                "پرهیز از خوراندن هر نوع ماده مسهل یا غذا",
                "سرم‌تراپی وریدی جهت جبران دهیدراتاسیون و اختلالات یونی ناشی از استفراغ",
                "مشاوره جراحی جهت لاپاراتومی اکتشافی یا اندوسکوپی خارج‌سازی",
            ],
            "description": "گیر افتادن مواد هضم‌نشدنی در پیلور یا روده‌ها که می‌تواند به پرفوراسیون، نکروز و پریتونیت باکتریایی منجر شود.",
        },
        {
            "id": "canine_kennel_cough",
            "species": ["dog", "canine", "سگ"],
            "condition_fa": "تراکئوبرونشیت عفونی سگ‌سانان (سرفه کنل)",
            "condition_en": "Infectious Canine Tracheobronchitis (Kennel Cough)",
            "keywords": ["سرفه خشک", "سرفه", "صدای غاز", "عطسه", "ترشح بینی", "بلع مکرر"],
            "red_flags": ["تنگی نفس و تنفس با دهان باز", "ترشحات چرکی سبز-زرد بینی و تب بالا"],
            "base_weight": 0.75,
            "triage": "فوری",
            "recommended_tests": [
                "معاینه لمسی نای (Tracheal Palpation) برای القای رفلکس سرفه",
                "رادیوگرافی قفسه سینه جهت رد پنومونی و کلاپس تراشه",
                "کشت باکتریایی یا PCR سواپ حلق و بینی در موارد مزمن",
            ],
            "immediate_actions": [
                "استفاده از قلاده بدنی به جای قلاده گردنی جهت کاهش تحریک مجاری هوایی",
                "قرار دادن در محیط با هوای مرطوب (بخور آب گرم)",
                "درمان‌های ضدسرفه و در صورت عفونت ثانویه، داکسی‌سایکلین طبق دستور پزشک",
            ],
            "description": "عفونت بسیار مسری مجاری هوایی فوقانی معمولاً با برودتلا برونکی‌سپتیکا یا پاراآنفلوآنزا متعاقب تماس با سایر سگ‌ها.",
        },
        {
            "id": "canine_otitis",
            "species": ["dog", "canine", "سگ"],
            "condition_fa": "عفونت گوش خارجی سگ (Otitis Externa)",
            "condition_en": "Canine Otitis Externa",
            "keywords": ["خارش گوش", "تکان دادن سر", "بوی بد گوش", "ترشحات گوش", "قرمزی لاله گوش", "درد گوش"],
            "red_flags": ["کجی سر (Head Tilt)", "حرکات غیرعادی چشم (نیستاگموس)", "درد بسیار شدید در باز کردن فک"],
            "base_weight": 0.7,
            "triage": "عادی",
            "recommended_tests": [
                "اتوسکوپی جهت بررسی سلامت پرده صماخ و حضور اجسام خارجی (مانند خار گندم)",
                "سیتولوژی اسمیر گوش (رنگ‌آمیزی Diff-Quik) برای تشخیص قارچ مالاسزیا یا باکتری‌ها",
            ],
            "immediate_actions": [
                "شستشو و پاکسازی مجرای گوش با محلول‌های گوش‌پاک‌کن خنثی",
                "پرهیز از استفاده از گوش‌پاک‌کن پنبه‌ای (Cotton Swab) توسط مالک",
                "شروع قطره‌های ترکیبی ضدالتهاب، ضدقارچ و ضدباکتری",
            ],
            "description": "التهاب و عفونت ثانویه در مجرای گوش خارجی ناشی از آلرژی زمینه‌ای، رطوبت یا نفوذ اجسام خارجی.",
        },

        # --- گربه (Feline) ---
        {
            "id": "feline_flutd",
            "species": ["cat", "feline", "گربه"],
            "condition_fa": "سندرم انسداد و بیماری مجاری ادراری تحتانی گربه (FLUTD / Blocked Cat)",
            "condition_en": "Feline Lower Urinary Tract Disease & Urethral Obstruction",
            "keywords": ["عدم دفع ادرار", "قطع ادرار", "زور زدن در خاک", "خون در ادرار", "میو کشیدن هنگام ادرار", "لیسیدن آلت تناسلی", "استفراغ", "بی‌حالی"],
            "red_flags": ["بیش از ۲۴ ساعت عدم خروج ادرار", "مثانه متسع و سفت به اندازه پرتقال در لمس", "بی‌حالی شدید و آریتمی قلبی (احتمال هیپرکالمی)"],
            "base_weight": 0.95,
            "triage": "اورژانسی",
            "recommended_tests": [
                "سنجش اورژانسی پتاسیم، کراتینین و نیتروژن اوره خون (BUN / Cr / K+)",
                "آنالیز کامل میکروسکوپی ادرار و رسوب‌شناسی (بررسی بلورهای استروویت یا اگزالات)",
                "رادیوگرافی و سونوگرافی مثانه و پیشابراه جهت رد سنگ‌های ادراری (Uroliths)",
            ],
            "immediate_actions": [
                "سونداژ فوری پیشابراه تحت آرام‌بخشی سبک جهت رفع انسداد مکانیکی",
                "در صورت وجود هیپرکالمی تهدیدکننده، تجویز فوری کلسیم گلوکونات، انسولین و گلوکز",
                "مایع‌درمانی جهت تسریع شستشوی متابولیت‌های سمی و برقراری برون‌ده ادراری",
            ],
            "description": "اورژانس کشنده بالینی مخصوصاً در گربه‌های نر که به دلیل تجمع کریستال‌ها یا اسپاسم اورترا رخ داده و طی ۲۴ تا ۴۸ ساعت منجر به ازوتمی و ایست قلبی می‌شود.",
        },
        {
            "id": "feline_uri",
            "species": ["cat", "feline", "گربه"],
            "condition_fa": "سندرم تنفسی فوقانی گربه‌ها / آنفولانزای گربه (Cat Flu)",
            "condition_en": "Feline Upper Respiratory Tract Infection (FHV-1 / FCV)",
            "keywords": ["عطسه", "ترشحات چشم", "ترشحات بینی", "زخم دهان", "زخم زبان", "تب", "بی‌اشتهایی", "آبریزش بینی"],
            "red_flags": ["زخم عمیق قرنیه با کراتیت شدید", "تنگی نفس شدید و تنفس از راه دهان", "بی‌آبی و بی‌اشتهایی کامل بیش از ۳ روز"],
            "base_weight": 0.8,
            "triage": "فوری",
            "recommended_tests": [
                "تست فلورسئین قرنیه جهت بررسی زخم‌های دندریتیک هرپسی چشم",
                "سواپ و پنل مولکولی PCR عوامل تنفسی گربه (هرپس، کالی‌سی، کلامیدیا)",
                "معاینه دقیق حفره دهان و لثه‌ها",
            ],
            "immediate_actions": [
                "پاکسازی منظم ترشحات دور چشم و بینی با گاز استریل و سرم فیزیولوژی",
                "گرم کردن غذاهای بودار و خوش‌خوراک برای تشویق گربه به غذا خوردن (به علت افت حس بویایی)",
                "قطره‌های موضعی چشمی ضد باکتری یا ضد ویروس",
            ],
            "description": "عفونت حاد ویروسی به همراه عفونت‌های باکتریایی ثانویه که موجب درگیری مخاط تنفسی و ملتحمه چشم در گربه‌ها می‌شود.",
        },
        {
            "id": "feline_fip",
            "species": ["cat", "feline", "گربه"],
            "condition_fa": "پریتونیت عفونی گربه‌ها (FIP)",
            "condition_en": "Feline Infectious Peritonitis",
            "keywords": ["بزرگی شکم", "آسیت", "مایع در شکم", "تب مزمن", "کاهش وزن شدید", "زردی", "بی‌حالی مزمن"],
            "red_flags": ["دیسترس تنفسی ناشی از تجمع مایع در قفسه سینه (پلورال افیوژن)", "زردی شدید مخاطات"],
            "base_weight": 0.85,
            "triage": "فوری",
            "recommended_tests": [
                "آنالیز بیوشیمیایی و سلولی مایع آسیت یا پلورال (تست ریوالتا)",
                "الکتروفورز پروتئین‌های سرم (بررسی نسبت آلبومین به گلوبولین A:G)",
                "سونوگرافی محوطه بطنی جهت بررسی ضایعات گرانولوماتوز",
            ],
            "immediate_actions": [
                "تخلیه تشخیصی-درمانی مایع در صورت بروز تنگی نفس حاد (تراکوسنتز یا پاراسنتز)",
                "بررسی پروتکل‌های دارویی نوین ضدویروسی آنالوگ نوکلئوزید (GS-441524)",
                "حمایت تغذیه‌ای و کنترل تب",
            ],
            "description": "بیماری واسطه‌ای-ایمنی کشنده ناشی از جهش کرونا ویروس روده‌ای گربه با دو فرم خشک (گرانولوماتوز) و مرطوب (افیوژن سلی).",
        },
        {
            "id": "feline_ckd",
            "species": ["cat", "feline", "گربه"],
            "condition_fa": "نارسایی مزمن کلیه در گربه (CKD)",
            "condition_en": "Chronic Kidney Disease in Cats",
            "keywords": ["پرنوشی", "پرادراری", "لاغری", "استفراغ", "بوی بد دهان", "زخم دهان", "خشکی موها"],
            "red_flags": ["استفراغ غیرقابل کنترل و کم‌آبی شدید", "تشنج ناشی از سندرم اورمیک", "کوری ناگهانی ناشی از فشار خون بالا"],
            "base_weight": 0.8,
            "triage": "فوری",
            "recommended_tests": [
                "سنجش مارکر تخصصی کلیوی SDMA به همراه کراتینین و BUN",
                "اندازه‌گیری وزن مخصوص ادرار (USG) و تست پروتئین به کراتینین ادرار (UPC)",
                "سنجش فشار خون سیستولیک با دستگاه داپلر",
                "سونوگرافی بافت پارانشیم کلیه‌ها",
            ],
            "immediate_actions": [
                "سرم‌تراپی زیرپوستی یا وریدی جهت خروج متابولیت‌های ازوتمیک",
                "تغییر رژیم غذایی به جیره اختصاصی رنال با فسفر و پروتئین کنترل‌شده",
                "تجویز داروهای بایندر فسفر و کنترل‌کننده اسید اوریک",
            ],
            "description": "کاهش تدریجی و غیرقابل برگشت عملکرد نفرون‌های کلیه در گربه‌های میانسال و مسن.",
        },

        # --- پرندگان (Avian) ---
        {
            "id": "avian_egg_binding",
            "species": ["bird", "avian", "پرنده", "طوطی", "قناری", "عروس هلندی"],
            "condition_fa": "احتباس تخم در پرنده ماده (Egg Binding / Dystocia)",
            "condition_en": "Avian Egg Binding / Dystocia",
            "keywords": ["کف قفس نشستن", "اتساع انتهای شکم", "تنفس با دهان باز", "زور زدن پرنده", "فلجی پا", "بی‌حرکتی پرنده"],
            "red_flags": ["پرنده کف قفس افتاده و توان ایستادن روی میله ندارد", "سیانوز و تنگی نفس حاد"],
            "base_weight": 0.95,
            "triage": "اورژانسی",
            "recommended_tests": [
                "رادیوگرافی دیجیتال تمام‌بدن پرنده جهت موقعیت‌یابی تخم و بررسی ساختار پوسته",
                "معاینه و لمس دقیق بدون اعمال فشار شکننده",
            ],
            "immediate_actions": [
                "انتقال پرنده به انکوباتور با دمای ۳۰-۳۲ درجه سانتی‌گراد و رطوبت بالا (۷۰٪)",
                "تزریق کلسیم گلوکونات و ویتامین D3 طبق دوز محاسباتی پرندگان",
                "روان‌کاری کلوآک با ژل استریل لوبریکانت و اکسیژن‌تراپی",
            ],
            "description": "ناتوانی پرنده ماده در دفع تخم از مجرای تخم‌بر (Oviduct) که فشار بر عروق لگنی و کلیه‌ها آورده و طی ساعات اولیه کشنده است.",
        },
        {
            "id": "avian_crop_stasis",
            "species": ["bird", "avian", "پرنده", "طوطی", "کاسکو", "مرغ عشق"],
            "condition_fa": "استاز و انباشتگی چیندان پرنده (Sour Crop / Crop Stasis)",
            "condition_en": "Avian Crop Stasis & Candidiasis",
            "keywords": ["بزرگی چیندان", "بالا آوردن دانه", "بوی ترشیدگی دهان", "پف کردن پرها", "خواب‌آلودگی", "عدم هضم غذا"],
            "red_flags": ["آسپیراسیون مایع چیندان به ریه‌ها و خفگی", "کم‌آبی شدید و تحلیل رفتن عضله سینه (Keel Bone)"],
            "base_weight": 0.8,
            "triage": "فوری",
            "recommended_tests": [
                "سیتولوژی و اسمیر مستقیم مایع چیندان (بررسی مخمر کاندیدا و باکتری‌ها)",
                "معاینه فیزیکی و ترانس‌ایلومینیشن چیندان",
            ],
            "immediate_actions": [
                "تخلیه آرام محتویات راکد با سوند معده باریک توسط فرد آموزش‌دیده",
                "شستشوی ملایم با سالین گرم",
                "داروهای ضدقارچ (نیستاتین) و مایع‌درمانی حمایتی",
            ],
            "description": "توقف حرکات فیزیولوژیک چیندان به دلیل عفونت‌های کاندیدیایی، باکتریایی یا سوءتغذیه جوجه‌ها.",
        },

        # --- خرگوش و جوندگان (Rabbits & Small Rodents) ---
        {
            "id": "rabbit_gi_stasis",
            "species": ["rabbit", "خرگوش", "خوکچه هندی", "جونده", "همستر"],
            "condition_fa": "استاز حاد دستگاه گوارش خرگوش (Rabbit GI Stasis)",
            "condition_en": "Rabbit Gastrointestinal Stasis Syndrome",
            "keywords": ["عدم دفع مدفوع", "قطع مدفوع", "بی‌اشتهایی", "قوز کردن خرگوش", "دندان قروچه ناشی از درد", "کم شدن مدفوع"],
            "red_flags": ["بیش از ۱۲ ساعت قطعی مطلق مدفوع", "کاهش دمای بدن خرگوش به زیر ۳۷.۵ درجه", "اتساع شدید و نفخ روده و معده"],
            "base_weight": 0.95,
            "triage": "اورژانسی",
            "recommended_tests": [
                "رادیوگرافی شکم جهت افتراق بین انسداد مکانیکی با استاز عملکردی",
                "پایش قند خون (گلوکز بالا نشان‌دهنده درد حاد یا انسداد حاد است)",
            ],
            "immediate_actions": [
                "تسکین درد فوری (ملوکسیکام یا بوپرنورفین) - کلیدی‌ترین بخش درمان خرگوش",
                "سرم‌تراپی وریدی یا زیرپوستی گرم",
                "تغذیه کمکی اجباری با سرنگ (Critical Care) مشروط به عدم وجود انسداد در رادیوگرافی",
            ],
            "description": "سندرم کشنده توقف حرکات لوله‌گوارش خرگوش؛ درد و استرس باعث چرخه معیوب بی‌اشتهایی و مرگ روده می‌شود.",
        },

        # --- موارد عمومی و اورژانس‌های مشترک (General Emergencies) ---
        {
            "id": "general_heatstroke",
            "species": ["all", "سگ", "گربه"],
            "condition_fa": "گرمازدگی حاد و هیپرترمی (Heatstroke)",
            "condition_en": "Acute Severe Heatstroke & Hyperthermia",
            "keywords": ["گرمازدگی", "له‌له زدن شدید", "زبان سرخ پررنگ", "غش", "تلوتلو خوردن", "دمای بالای ۴۰", "کف دهان"],
            "red_flags": ["دمای مقعدی بالای ۴۰.۵ درجه سانتی‌گراد", "تشنج، کما یا پتشی و پورپورا در پوست (نشان DIC)"],
            "base_weight": 0.95,
            "triage": "اورژانسی",
            "recommended_tests": [
                "پایش مداوم دمای مرکزی بدن با ترمومتر رکتال",
                "تست‌های انعقادی (PT / PTT) جهت رد انعقاد منتشر داخل عروقی (DIC)",
                "پروفایل بیوشیمیایی جهت بررسی آسیب نارسایی حاد کلیه و نکروز سلول‌های کبدی",
            ],
            "immediate_actions": [
                "خنک‌سازی فعال با اسپری آب ولرم و جریان پنکه (هرگز از یخ استفاده نشود تا انقباض عروقی رخ ندهد)",
                "قطع فرآیند خنک‌سازی با رسیدن دما به ۳۹.۴ جهت پیشگیری از هیپوترمی ریباند",
                "اکسیژن‌تراپی و سرم‌تراپی خنک وریدی",
            ],
            "description": "افزایش مرگبار دمای مرکزی بدن ناشی از عدم توانایی دفع گرما در محیط‌های بسته یا فعالیت در گرما.",
        },
        {
            "id": "general_toxin",
            "species": ["all", "سگ", "گربه"],
            "condition_fa": "مسمومیت حاد دارویی، شیمیایی یا غذایی",
            "condition_en": "Acute Toxic Ingestion / Poisoning",
            "keywords": ["مسمومیت", "تشنج", "لرزش بدن", "استفراغ ناگهانی", "مردمک گشاد", "خوردن شکلات", "خوردن قرص", "خوردن جونده‌کش"],
            "red_flags": ["تشنج‌های مداوم یا از دست رفتن هوشیاری", "خونریزی‌های خودبه‌خودی ناشی از سموم ضدانعقادی رتیکوسید"],
            "base_weight": 0.9,
            "triage": "اورژانسی",
            "recommended_tests": [
                "بررسی پروفایل انعقادی کامل",
                "پنل سم‌شناسی و بررسی اسیدوز متابولیک",
                "سنجش آنزیم‌های کبد و کلیه",
            ],
            "immediate_actions": [
                "شناسایی دقیق ماده سمی، دوز مصرفی و زمان بلع",
                "القای استفراغ (فقط در صورتی که کمتر از ۲ ساعت گذشته و بیمار هوشیار باشد و ماده سوزاننده نباشد)",
                "تجویز شارکول فعال (کربن فعال) به عنوان جاذب سم در روده",
            ],
            "description": "ورود سموم اگزوژنوس که نیازمند خنثی‌سازی فوری با آنتی‌دوت‌های اختصاصی یا سم‌زدایی عمومی است.",
        },
    ]

    # فهرست علائم رایج بر اساس گونه‌ها جهت تغذیه فرم فرانت‌اند
    COMMON_SYMPTOMS: Dict[str, Any] = {
        "general": [
            "استفراغ",
            "اسهال",
            "بی‌حالی و ضعف",
            "بی‌اشتهایی",
            "کاهش وزن",
            "تب",
            "تغییر در دفع ادرار",
            "سرفه و عطسه",
            "خارش و ضایعات پوستی",
            "لنگش و درد حرکتی",
        ],
        "by_species": {
            "سگ": [
                "اسهال خونی",
                "استفراغ مکرر",
                "اتساع و بادکردگی شکم",
                "تلاش ناموفق برای استفراغ (عق زدن)",
                "سرفه خشک با صدای غاز",
                "خارش شدید و بوی بد گوش",
                "له‌له زدن مفرط",
                "لنگش دست یا پا",
            ],
            "گربه": [
                "عدم خروج ادرار یا قطره‌قطره آمدن",
                "زور زدن و ناله در جعبه خاک",
                "لیسیدن غیرعادی ناحیه تناسلی",
                "ترشحات چرکی چشم و عطسه",
                "زخم‌های دهانی و آبریزش دهان",
                "بزرگی و اتساع شکم",
                "پرنوشی و پرادراری شدید",
            ],
            "پرنده": [
                "نشستن کف قفس و بی‌حرکتی",
                "پف کردن پرها و چرت زدن",
                "تنفس سخت با بال‌های باز و منقار باز",
                "اتساع ناحیه شکم و کلوآک",
                "تورم و بوی ترشیدگی چیندان",
                "تغییر رنگ یا قوام مدفوع پرنده",
            ],
            "خرگوش": [
                "توقف کامل مدفوع (بیش از ۱۲ ساعت)",
                "کاهش اشتها و رد کردن یونجه",
                "قوز کردن و دندان قروچه از درد",
                "خیس شدن چانه به دلیل رشد دندان‌ها",
                "بی‌حالی و سرد شدن گوش‌ها",
            ],
        }
    }

    @classmethod
    def get_common_symptoms(cls) -> CommonSymptomsResponse:
        # لیست علائم آماده برای سلکتورها و تگ‌های فرانت
        return CommonSymptomsResponse(
            general=cls.COMMON_SYMPTOMS["general"],
            by_species=cls.COMMON_SYMPTOMS["by_species"]
        )

    @classmethod
    def _normalize_text(cls, text: str) -> str:
        # یکسان‌سازی حروف فارسی (ی و ک و نیم‌فاصله‌ها)
        if not text:
            return ""
        return (
            text.replace("ي", "ی")
            .replace("ك", "ک")
            .replace("‌", " ")  # نیم‌فاصله به فاصله برای توکنایز ساده
            .strip()
            .lower()
        )

    @classmethod
    def analyze_symptoms(cls, request: SymptomAnalysisRequest) -> SymptomAnalysisResponse:
        # بررسی علائم، تطبیق با پایگاه دانش و محاسبه درصد احتمال بیماری‌ها
        user_species = cls._normalize_text(request.species)
        
        # ترکیب علائم ورودی و متن تکمیلی
        all_symptom_tokens = [cls._normalize_text(s) for s in request.symptoms]
        if request.additional_notes:
            all_symptom_tokens.append(cls._normalize_text(request.additional_notes))
        joined_text = " ".join(all_symptom_tokens)

        detected_red_flags: List[str] = []
        scored_conditions: List[Dict[str, Any]] = []

        # بررسی دمای بدن در صورت ثبت در علائم حیاتی
        if request.vital_signs and request.vital_signs.temperature_celsius:
            temp = request.vital_signs.temperature_celsius
            if temp >= 40.0:
                detected_red_flags.append(f"دمای بدن بحرانی ({temp} درجه سانتی‌گراد) - تب شدید یا گرمازدگی")
            elif temp <= 37.0:
                detected_red_flags.append(f"هیپوترمی شدید ({temp} درجه سانتی‌گراد) - افت کشنده دمای مرکزی بدن")

        # بررسی انطباق بر روی پایگاه دانش
        for entry in cls.KNOWLEDGE_BASE:
            # ۱. بررسی هماهنگی گونه
            species_match = False
            for sp in entry["species"]:
                if sp == "all" or sp in user_species or user_species in sp:
                    species_match = True
                    break
            
            if not species_match:
                continue

            # ۲. بررسی کلمات کلیدی و امتیازدهی
            matched_keywords = []
            for kw in entry["keywords"]:
                norm_kw = cls._normalize_text(kw)
                if norm_kw in joined_text or any(token in norm_kw or norm_kw in token for token in all_symptom_tokens):
                    matched_keywords.append(kw)

            if not matched_keywords:
                continue

            # محاسبه ضریب انطباق
            keyword_ratio = len(matched_keywords) / max(len(entry["keywords"]) * 0.4, 1.0)
            score = min(keyword_ratio * entry["base_weight"], 0.98)

            # تقویت امتیاز در صورت تطابق سن پرخطر (مثلاً توله سگ برای پاروو)
            if "age_risk_months" in entry and request.age_months is not None:
                min_age, max_age = entry["age_risk_months"]
                if min_age <= request.age_months <= max_age:
                    score = min(score + 0.15, 0.99)

            # ۳. بررسی علائم خط قرمز اختصاصی این بیماری
            condition_red_flags = []
            for rf in entry.get("red_flags", []):
                norm_rf = cls._normalize_text(rf)
                # انطباق هوشمند با کلمات کلیدی خط قرمز
                rf_words = [w for w in norm_rf.split() if len(w) > 3]
                match_count = sum(1 for w in rf_words if w in joined_text)
                if match_count >= 1:
                    condition_red_flags.append(rf)
                    if rf not in detected_red_flags:
                        detected_red_flags.append(rf)

            likelihood = "پایین"
            if score >= 0.70:
                likelihood = "بالا"
            elif score >= 0.40:
                likelihood = "متوسط"

            scored_conditions.append({
                "condition_fa": entry["condition_fa"],
                "condition_en": entry["condition_en"],
                "likelihood": likelihood,
                "confidence_score": round(score, 2),
                "description": f"{entry['description']} (علائم منطبق: {'، '.join(matched_keywords)})",
                "recommended_tests": entry["recommended_tests"],
                "immediate_actions": entry["immediate_actions"],
                "triage": entry["triage"],
                "red_flags": condition_red_flags,
            })

        # مرتب‌سازی تشخیص‌ها بر اساس بیشترین امتیاز
        scored_conditions.sort(key=lambda x: x["confidence_score"], reverse=True)

        # اگر هیچ سناریوی خاصی مطابقت پیدا نکرد، تشخیص‌های عمومی ارائه شود
        if not scored_conditions:
            scored_conditions.append({
                "condition_fa": "سندرم بالینی عمومی نیازمند معاینه فیزیکی",
                "condition_en": "Nonspecific Clinical Syndrome Requiring Full Exam",
                "likelihood": "متوسط",
                "confidence_score": 0.50,
                "description": "علائم وارد شده به صورت اختصاصی با یک پاتولوژی حاد تطابق کامل ندارد؛ نیاز به اخذ تاریخچه دقیق و معاینه بالینی حضوری است.",
                "recommended_tests": [
                    "معاینه فیزیکی کامل شامل لمس غدد لنفاوی و مخاطات",
                    "آزمایش پایه هماتولوژی و بیوشیمی خون (CBC / Biochemical Profile)",
                ],
                "immediate_actions": [
                    "پایش مداوم مصرف آب و غذا و دفع ادرار و مدفوع",
                    "مراجعه به کلینیک جهت معاینه جامع فیزیکی",
                ],
                "triage": "عادی",
                "red_flags": [],
            })

        # تجمیع آزمایش‌های پیشنهادی و اقدامات اولیه بدون تکرار
        aggregated_tests: List[str] = []
        aggregated_actions: List[str] = []
        for cond in scored_conditions[:3]:  # سه تشخیص اول
            for t in cond["recommended_tests"]:
                if t not in aggregated_tests:
                    aggregated_tests.append(t)
            for a in cond["immediate_actions"]:
                if a not in aggregated_actions:
                    aggregated_actions.append(a)

        # تعیین سطح تریاژ
        triage_level = "عادی"
        triage_color = "green"
        triage_reason = "علائم حاضر فاقد نشانه‌های فوریتی حاد ارزیابی شدند؛ ویزیت طبق نوبت‌دهی عادی توصیه می‌شود."

        # شرایط تریاژ اورژانسی
        if detected_red_flags or any(c["triage"] == "اورژانسی" and c["confidence_score"] >= 0.65 for c in scored_conditions):
            triage_level = "اورژانسی"
            triage_color = "red"
            triage_reason = "شناسایی نشانه‌های خطر حیاتی (Red Flags) یا احتمال بالای پاتولوژی حاد و تهدیدکننده زندگی؛ نیاز به مداخله فوری پزشکی!"
        elif any(c["triage"] in ["اورژانسی", "فوری"] for c in scored_conditions):
            triage_level = "فوری"
            triage_color = "amber"
            triage_reason = "وجود علائم حاد که در صورت عدم درمان سریع می‌تواند تشدید گردد؛ معاینه در کمتر از ۱۲ تا ۲۴ ساعت آینده الزامی است."

        # آماده‌سازی آیتم‌های تشخیص افتراقی
        differential_items = [
            DifferentialDiagnosisItem(
                condition_fa=c["condition_fa"],
                condition_en=c["condition_en"],
                likelihood=c["likelihood"],
                confidence_score=c["confidence_score"],
                description=c["description"],
            )
            for c in scored_conditions[:5]  # حداکثر ۵ تشخیص برتر
        ]

        disclaimer = (
            "سلب مسئولیت پزشکی: این تحلیل توسط موتور استنتاج قوانین هوش مصنوعی دامپزشکی (CDSS) صرفاً به عنوان "
            "دستیار پشتیبان تصمیم‌گیری بالینی تولید شده و به هیچ وجه جایگزین معاینه حضوری، ارزیابی پاراکلینیکی، "
            "و قضاوت نهایی دامپزشک دارای صلاحیت نمی‌باشد."
        )

        return SymptomAnalysisResponse(
            triage_level=triage_level,
            triage_color=triage_color,
            triage_reason=triage_reason,
            differential_diagnoses=differential_items,
            recommended_diagnostic_tests=aggregated_tests[:6],
            red_flags=detected_red_flags,
            immediate_actions=aggregated_actions[:5],
            disclaimer=disclaimer,
            engine_used="موتور استنتاج بالینی بومی دامپزشکی (Veterinary Clinical Heuristic Engine - 100% Offline)",
            timestamp=datetime.now(timezone.utc),
        )
