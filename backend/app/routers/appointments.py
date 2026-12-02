from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentStatusUpdate,
    AppointmentResponse,
)
from app.core.dependencies import require_any_authenticated
from app.services import appointment_service

router = APIRouter(prefix="/appointments", tags=["Appointments Management"])


# List appointments with search and filters
@router.get("", response_model=List[AppointmentResponse])
def get_appointments(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    status: Optional[str] = Query(None, description="Filter by status: pending, confirmed, completed, cancelled"),
    appointment_date: Optional[date] = Query(None, description="Filter by exact appointment date"),
    start_date: Optional[date] = Query(None, description="Filter from this date onward"),
    end_date: Optional[date] = Query(None, description="Filter up to this date"),
    veterinarian_id: Optional[int] = Query(None, description="Filter by veterinarian ID (Admin only)"),
    pet_id: Optional[int] = Query(None, description="Filter by pet ID"),
    search: Optional[str] = Query(None, description="Search in reason, notes, pet name, or vet name"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return appointment_service.list_appointments(
        db,
        current_user=current_user,
        skip=skip,
        limit=limit,
        status_filter=status,
        date_filter=appointment_date,
        start_date=start_date,
        end_date=end_date,
        veterinarian_id=veterinarian_id,
        pet_id=pet_id,
        search=search
    )


# Book a new appointment
@router.post("", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
def book_appointment(
    appt_in: AppointmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return appointment_service.create_appointment(db, appt_in=appt_in, current_user=current_user)


# View one appointment
@router.get("/{appt_id}", response_model=AppointmentResponse)
def get_appointment(
    appt_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return appointment_service.get_appointment_by_id(db, appt_id=appt_id, current_user=current_user)


# Change appointment status (confirm, cancel, visited)
@router.put("/{appt_id}/status", response_model=AppointmentResponse)
def update_appointment_status(
    appt_id: int,
    status_in: AppointmentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return appointment_service.update_appointment_status(
        db,
        appt_id=appt_id,
        status_in=status_in,
        current_user=current_user
    )


# Delete an appointment
@router.delete("/{appt_id}")
def delete_appointment(
    appt_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return appointment_service.delete_appointment(db, appt_id=appt_id, current_user=current_user)
