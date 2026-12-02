from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class VitalSigns(BaseModel):
    temperature_celsius: Optional[float] = Field(None, description="دمای بدن به سانتی‌گراد")
    heart_rate_bpm: Optional[int] = Field(None, description="ضربان قلب در دقیقه")
    respiratory_rate: Optional[int] = Field(None, description="تعداد تنفس در دقیقه")


class SymptomAnalysisRequest(BaseModel):
    pet_id: Optional[int] = Field(None, description="شناسه پرونده حیوان در صورت انتخاب از دیتابیس")
    species: str = Field(..., min_length=2, description="گونه حیوان (مانند: سگ، گربه، پرنده، خرگوش)")
    breed: Optional[str] = Field(None, description="نژاد حیوان")
    age_months: Optional[int] = Field(None, ge=0, description="سن حیوان به ماه")
    weight_kg: Optional[float] = Field(None, gt=0, description="وزن حیوان به کیلوگرم")
    gender: Optional[str] = Field(None, description="جنسیت (نر / ماده)")
    symptoms: List[str] = Field(..., min_length=1, description="فهرست علائم بالینی مشاهده شده")
    additional_notes: Optional[str] = Field(None, description="شرح حال تکمیلی یا روند پیشرفت علائم")
    duration_days: Optional[int] = Field(None, ge=0, description="تعداد روزهای سپری شده از شروع علائم")
    vital_signs: Optional[VitalSigns] = None
    # Optional cloud model settings (Cloud LLM)
    api_key: Optional[str] = Field(None, description="کلید API اختصاصی کاربر جهت تحلیل عمیق ابری")
    provider: Optional[str] = Field("local", description="ارائه‌دهنده: local, gemini, openai_compatible")
    model_name: Optional[str] = Field(None, description="نام مدل هوش مصنوعی (مانند gemini-1.5-flash یا deepseek-chat)")
    custom_api_url: Optional[str] = Field(None, description="آدرس اختصاصی سرور سازگار با OpenAI")


class DifferentialDiagnosisItem(BaseModel):
    condition_fa: str = Field(..., description="نام بیماری به فارسی")
    condition_en: str = Field(..., description="نام علمی یا انگلیسی بیماری")
    likelihood: str = Field(..., description="سطح احتمال: بالا، متوسط، پایین")
    confidence_score: float = Field(..., ge=0.0, le=1.0, description="ضریب اطمینان بین ۰ تا ۱")
    description: str = Field(..., description="شرح بالینی و علل انطباق با علائم")


class SymptomAnalysisResponse(BaseModel):
    triage_level: str = Field(..., description="سطح فوریت: اورژانسی، فوری، عادی")
    triage_color: str = Field(..., description="رنگ هشدار تریاژ: red, amber, green")
    triage_reason: str = Field(..., description="علت اختصاص این سطح تریاژ")
    differential_diagnoses: List[DifferentialDiagnosisItem] = Field(..., description="تشخیص‌های افتراقی بالینی")
    recommended_diagnostic_tests: List[str] = Field(..., description="آزمایش‌ها و تصویربرداری‌های پیشنهادی")
    red_flags: List[str] = Field(default_factory=list, description="علائم خط قرمز و تهدیدکننده حیات")
    immediate_actions: List[str] = Field(default_factory=list, description="اقدامات اولیه و مراقبت‌های بالینی فوری")
    contraindications_warnings: List[str] = Field(default_factory=list, description="هشدارهای منع مصرف دارویی و مسمومیت‌ها")
    vital_signs_evaluation: Optional[str] = Field(None, description="ارزیابی فیزیولوژیک علائم حیاتی با توجه به گونه")
    deep_clinical_analysis: Optional[str] = Field(None, description="تحلیل تفصیلی پاتوفیزیولوژی توسط مدل LLM")
    engine_used: str = Field(..., description="موتور استنتاج مورد استفاده")
    engine_badge: str = Field("local_cdss", description="کد نوع موتور: local_cdss, gemini_cloud, openai_cloud")
    disclaimer: str = Field(..., description="متن سلب مسئولیت پزشکی قانونی")
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CommonSymptomsResponse(BaseModel):
    general: List[str]
    by_species: Dict[str, List[str]]


class TestConnectionRequest(BaseModel):
    provider: str = Field(..., description="ارائه‌دهنده: gemini یا openai_compatible")
    api_key: str = Field(..., min_length=5, description="کلید API جهت تست")
    model_name: Optional[str] = Field(None, description="نام مدل جهت آزمون")
    custom_api_url: Optional[str] = Field(None, description="آدرس اختصاصی در صورت استفاده از ارائه‌دهنده سفارشی")


class TestConnectionResponse(BaseModel):
    success: bool
    provider: str
    model: str
    message: str
    latency_ms: Optional[int] = None


class ClinicAISettingResponse(BaseModel):
    id: int
    provider: str
    has_api_key: bool
    masked_api_key: Optional[str] = None
    model_name: str
    custom_api_url: Optional[str] = None
    is_enabled: bool
    updated_at: Optional[datetime] = None


class ClinicAISettingUpdate(BaseModel):
    provider: Optional[str] = Field("gemini", description="ارائه‌دهنده: gemini یا openai_compatible")
    api_key: Optional[str] = Field(None, description="کلید جدید API. در صورت خالی بودن کلید قبلی حفظ می‌شود")
    model_name: Optional[str] = Field("gemini-1.5-flash", description="نام مدل")
    custom_api_url: Optional[str] = Field(None, description="آدرس اختصاصی سرور سازگار با OpenAI")
    is_enabled: Optional[bool] = Field(True, description="فعال یا غیرفعال بودن سرویس ابری کلینیک")


class PublicAIStatusResponse(BaseModel):
    is_configured: bool
    provider: str
    model_name: str
    is_enabled: bool
