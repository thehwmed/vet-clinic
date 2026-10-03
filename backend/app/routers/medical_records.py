from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User
from app.schemas.medical_record import (
    MedicalRecordCreate,
    MedicalRecordUpdate,
    MedicalRecordResponse,
)
from app.core.dependencies import require_any_authenticated, require_vet_or_admin
from app.services import medical_service

router = APIRouter(prefix="/medical-records", tags=["Medical Records Management"])


# لیست پرونده‌های پزشکی
@router.get("", response_model=List[MedicalRecordResponse])
def get_medical_records(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    pet_id: Optional[int] = Query(None, description="Filter records by pet ID"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return medical_service.list_medical_records(
        db,
        current_user=current_user,
        skip=skip,
        limit=limit,
        pet_id=pet_id
    )


# ثبت پرونده پزشکی جدید توسط پزشک یا ادمین
@router.post("", response_model=MedicalRecordResponse, status_code=status.HTTP_201_CREATED)
def create_medical_record(
    record_in: MedicalRecordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vet_or_admin)
):
    return medical_service.create_medical_record(db, record_in=record_in, current_user=current_user)


# مشاهده پرونده بر اساس آیدی
@router.get("/{record_id}", response_model=MedicalRecordResponse)
def get_medical_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return medical_service.get_medical_record_by_id(db, record_id=record_id, current_user=current_user)


# ویرایش پرونده پزشکی
@router.put("/{record_id}", response_model=MedicalRecordResponse)
def update_medical_record(
    record_id: int,
    record_in: MedicalRecordUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vet_or_admin)
):
    return medical_service.update_medical_record(
        db,
        record_id=record_id,
        record_in=record_in,
        current_user=current_user
    )
