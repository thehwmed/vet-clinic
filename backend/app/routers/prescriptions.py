from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User
from app.schemas.prescription import (
    PrescriptionCreate,
    PrescriptionUpdate,
    PrescriptionResponse,
)
from app.core.dependencies import require_any_authenticated, require_vet_or_admin
from app.services import prescription_service

router = APIRouter(prefix="/prescriptions", tags=["Prescriptions Management"])


# List prescriptions
@router.get("", response_model=List[PrescriptionResponse])
def get_prescriptions(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    medical_record_id: Optional[int] = Query(None, description="Filter by medical record ID"),
    pet_id: Optional[int] = Query(None, description="Filter by pet ID"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return prescription_service.list_prescriptions(
        db,
        current_user=current_user,
        skip=skip,
        limit=limit,
        medical_record_id=medical_record_id,
        pet_id=pet_id
    )


# Issue a new prescription for a record (vet or admin)
@router.post("", response_model=PrescriptionResponse, status_code=status.HTTP_201_CREATED)
def create_prescription(
    presc_in: PrescriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vet_or_admin)
):
    return prescription_service.create_prescription(db, presc_in=presc_in, current_user=current_user)


# View one prescription
@router.get("/{prescription_id}", response_model=PrescriptionResponse)
def get_prescription(
    prescription_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return prescription_service.get_prescription_by_id(
        db,
        prescription_id=prescription_id,
        current_user=current_user
    )


# Edit a prescription
@router.put("/{prescription_id}", response_model=PrescriptionResponse)
def update_prescription(
    prescription_id: int,
    presc_in: PrescriptionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vet_or_admin)
):
    return prescription_service.update_prescription(
        db,
        prescription_id=prescription_id,
        presc_in=presc_in,
        current_user=current_user
    )


# Delete a prescription by clinic staff
@router.delete("/{prescription_id}")
def delete_prescription(
    prescription_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vet_or_admin)
):
    return prescription_service.delete_prescription(
        db,
        prescription_id=prescription_id,
        current_user=current_user
    )
