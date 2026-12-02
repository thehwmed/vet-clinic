from datetime import date
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException, status

from app.models.user import User, UserRole, PetOwner, Veterinarian
from app.models.pet import Pet
from app.models.appointment import Appointment, AppointmentStatus
from app.schemas.appointment import AppointmentCreate, AppointmentStatusUpdate


def list_appointments(
    db: Session,
    current_user: User,
    skip: int = 0,
    limit: int = 100,
    status_filter: Optional[str] = None,
    date_filter: Optional[date] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    veterinarian_id: Optional[int] = None,
    pet_id: Optional[int] = None,
    search: Optional[str] = None
) -> List[Appointment]:
    # List appointments with date, vet and role filters
    query = db.query(Appointment).join(Pet).join(Veterinarian)

    if current_user.role == UserRole.PET_OWNER.value:
        owner = db.query(PetOwner).filter(PetOwner.user_id == current_user.id).first()
        if not owner:
            return []
        query = query.filter(Pet.owner_id == owner.id)
    elif current_user.role == UserRole.VETERINARIAN.value:
        vet = db.query(Veterinarian).filter(Veterinarian.user_id == current_user.id).first()
        if not vet:
            return []
        query = query.filter(Appointment.veterinarian_id == vet.id)
    else:
        # Admin can filter by a specific vet
        if veterinarian_id is not None:
            query = query.filter(Appointment.veterinarian_id == veterinarian_id)

    if pet_id is not None:
        query = query.filter(Appointment.pet_id == pet_id)

    if status_filter:
        query = query.filter(Appointment.status == status_filter.lower().strip())

    if date_filter is not None:
        query = query.filter(Appointment.appointment_date == date_filter)

    if start_date is not None:
        query = query.filter(Appointment.appointment_date >= start_date)

    if end_date is not None:
        query = query.filter(Appointment.appointment_date <= end_date)

    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Appointment.reason.ilike(search_fmt),
                Appointment.notes.ilike(search_fmt),
                Pet.name.ilike(search_fmt),
                Veterinarian.first_name.ilike(search_fmt),
                Veterinarian.last_name.ilike(search_fmt),
            )
        )

    return query.order_by(Appointment.appointment_date.asc(), Appointment.appointment_time.asc()).offset(skip).limit(limit).all()


def get_appointment_by_id(db: Session, appt_id: int, current_user: User) -> Appointment:
    # Get one appointment and check access
    appt = db.query(Appointment).filter(Appointment.id == appt_id).first()
    if not appt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found.")

    if current_user.role == UserRole.PET_OWNER.value:
        if appt.pet.owner.user_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")
    elif current_user.role == UserRole.VETERINARIAN.value:
        if appt.veterinarian.user_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    return appt


def create_appointment(db: Session, appt_in: AppointmentCreate, current_user: User) -> Appointment:
    # Book an appointment and check the vet has no clash
    # 1. Check the pet exists
    pet = db.query(Pet).filter(Pet.id == appt_in.pet_id).first()
    if not pet:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pet not found.")

    # An owner can only book for their own pet
    if current_user.role == UserRole.PET_OWNER.value:
        if pet.owner.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only book appointments for your own pets."
            )

    # 2. Check the vet is active
    vet = db.query(Veterinarian).filter(Veterinarian.id == appt_in.veterinarian_id).first()
    if not vet:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Veterinarian not found.")
    if not vet.user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Selected veterinarian is inactive.")

    # 3. Check for time clash (no two bookings for one vet at once)
    existing = db.query(Appointment).filter(
        Appointment.veterinarian_id == appt_in.veterinarian_id,
        Appointment.appointment_date == appt_in.appointment_date,
        Appointment.appointment_time == appt_in.appointment_time,
        Appointment.status != AppointmentStatus.CANCELLED.value
    ).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="The selected veterinarian is already booked for this date and time slot. Please choose another time."
        )

    appt = Appointment(
        pet_id=appt_in.pet_id,
        veterinarian_id=appt_in.veterinarian_id,
        appointment_date=appt_in.appointment_date,
        appointment_time=appt_in.appointment_time,
        reason=appt_in.reason.strip(),
        status=AppointmentStatus.PENDING.value,
        notes=appt_in.notes.strip() if appt_in.notes else None
    )
    db.add(appt)
    db.commit()
    db.refresh(appt)
    return appt


def update_appointment_status(
    db: Session,
    appt_id: int,
    status_in: AppointmentStatusUpdate,
    current_user: User
) -> Appointment:
    # Change status (confirm, done, cancel)
    appt = get_appointment_by_id(db, appt_id, current_user)

    target_status = status_in.status.lower().strip()
    valid_statuses = [s.value for s in AppointmentStatus]
    if target_status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}"
        )

    # An owner can only cancel their own appointment
    if current_user.role == UserRole.PET_OWNER.value:
        if target_status != AppointmentStatus.CANCELLED.value:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Pet Owners are only permitted to cancel their appointments."
            )

    appt.status = target_status
    if status_in.notes:
        appt.notes = status_in.notes.strip()

    db.commit()
    db.refresh(appt)
    return appt


def delete_appointment(db: Session, appt_id: int, current_user: User) -> dict:
    # Delete an appointment
    appt = get_appointment_by_id(db, appt_id, current_user)
    if current_user.role == UserRole.PET_OWNER.value and appt.status not in [AppointmentStatus.PENDING.value, AppointmentStatus.CANCELLED.value]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete an appointment that is already confirmed or completed."
        )

    db.delete(appt)
    db.commit()
    return {"message": "Appointment deleted successfully", "id": appt_id}
