from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User
from app.schemas.vaccination import (
    VaccinationCreate,
    VaccinationUpdate,
    VaccinationResponse,
)
from app.core.dependencies import require_any_authenticated, require_vet_or_admin
from app.services import vaccination_service

router = APIRouter(prefix="/vaccinations", tags=["Vaccinations Management"])


# لیست واکسن‌ها
@router.get("", response_model=List[VaccinationResponse])
def get_vaccinations(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    pet_id: Optional[int] = Query(None, description="Filter vaccinations by pet ID"),
    status: Optional[str] = Query(None, description="Filter by status: completed, upcoming, overdue"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return vaccination_service.list_vaccinations(
        db,
        current_user=current_user,
        skip=skip,
        limit=limit,
        pet_id=pet_id,
        status_filter=status
    )


# ثبت واکسیناسیون جدید توسط پزشک یا ادمین
@router.post("", response_model=VaccinationResponse, status_code=status.HTTP_201_CREATED)
def create_vaccination(
    vac_in: VaccinationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vet_or_admin)
):
    return vaccination_service.create_vaccination(db, vac_in=vac_in, current_user=current_user)


# مشاهده مشخصات یک رکورد واکسن
@router.get("/{vaccination_id}", response_model=VaccinationResponse)
def get_vaccination(
    vaccination_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return vaccination_service.get_vaccination_by_id(db, vaccination_id=vaccination_id, current_user=current_user)


# ویرایش سابقه واکسن
@router.put("/{vaccination_id}", response_model=VaccinationResponse)
def update_vaccination(
    vaccination_id: int,
    vac_in: VaccinationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vet_or_admin)
):
    return vaccination_service.update_vaccination(
        db,
        vaccination_id=vaccination_id,
        vac_in=vac_in,
        current_user=current_user
    )


# حذف واکسن توسط کادر کلینیک
@router.delete("/{vaccination_id}")
def delete_vaccination(
    vaccination_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vet_or_admin)
):
    return vaccination_service.delete_vaccination(db, vaccination_id=vaccination_id, current_user=current_user)
