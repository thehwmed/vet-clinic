from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import date

from app.database.database import get_db
from app.core.dependencies import get_current_active_user
from app.models.user import User, UserRole
from app.models.pet import Pet
from app.schemas.ai import (
    SymptomAnalysisRequest,
    SymptomAnalysisResponse,
    CommonSymptomsResponse,
    TestConnectionRequest,
    TestConnectionResponse,
)
from app.services.ai_service import VeterinaryAIService

router = APIRouter(prefix="/ai", tags=["AI Clinical Assistant"])


@router.post("/test-connection", response_model=TestConnectionResponse)
def test_connection(
    request: TestConnectionRequest,
    current_user: User = Depends(get_current_active_user),
):
    # تست زنده اتصال به ارائه‌دهنده هوش مصنوعی ابری
    return VeterinaryAIService.test_api_connection(request)


@router.get("/common-symptoms", response_model=CommonSymptomsResponse)
def get_common_symptoms(
    current_user: User = Depends(get_current_active_user),
):
    # گرفتن لیست علائم شایع بیماری‌ها برای فرم
    return VeterinaryAIService.get_common_symptoms()


@router.post("/analyze-symptoms", response_model=SymptomAnalysisResponse)
def analyze_symptoms(
    request: SymptomAnalysisRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    # تحلیل علائم حیوان با سیستم خبره بر اساس قوانین ثبت شده
    # در صورت ارائه شناسه حیوان، اطلاعات پرونده از پایگاه داده بازیابی و اعتبارسنجی می‌شود
    if request.pet_id:
        pet = db.query(Pet).filter(Pet.id == request.pet_id).first()
        if not pet:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="بیمار مورد نظر در سامانه یافت نشد."
            )

        # اگر کاربر مالک حیوان است، تنها به حیوانات خود دسترسی دارد
        if current_user.role == UserRole.PET_OWNER:
            if not current_user.pet_owner or pet.owner_id != current_user.pet_owner.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="شما فقط مجاز به درخواست ارزیابی هوشمند برای حیوانات تحت سرپرستی خود هستید."
                )

        # تکمیل خودکار اطلاعات پرونده در صورت عدم ورود در فرم
        if not request.species:
            request.species = pet.species
        if not request.breed and pet.breed:
            request.breed = pet.breed
        if not request.weight_kg and pet.weight:
            request.weight_kg = pet.weight
        if not request.gender and pet.gender:
            request.gender = pet.gender
        if request.age_months is None and pet.birth_date:
            today = date.today()
            months = (today.year - pet.birth_date.year) * 12 + (today.month - pet.birth_date.month)
            request.age_months = max(0, months)

    # اجرای تحلیل بالینی با موتور استنتاج
    try:
        response = VeterinaryAIService.analyze_symptoms(request)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطا در تحلیل علائم بالینی: {str(e)}"
        )
