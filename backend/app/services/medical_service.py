from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User, UserRole, PetOwner, Veterinarian
from app.models.pet import Pet
from app.models.appointment import Appointment, AppointmentStatus
from app.models.medical_record import MedicalRecord
from app.schemas.medical_record import MedicalRecordCreate, MedicalRecordUpdate


def list_medical_records(
    db: Session,
    current_user: User,
    skip: int = 0,
    limit: int = 100,
    pet_id: Optional[int] = None
) -> List[MedicalRecord]:
    # لیست پرونده‌های پزشکی (صاحب پت فقط پرونده‌های حیوان خودش رو می‌بینه)
    query = db.query(MedicalRecord).join(Pet)

    if current_user.role == UserRole.PET_OWNER.value:
        owner = db.query(PetOwner).filter(PetOwner.user_id == current_user.id).first()
        if not owner:
            return []
        query = query.filter(Pet.owner_id == owner.id)

    if pet_id is not None:
        query = query.filter(MedicalRecord.pet_id == pet_id)

    return query.order_by(MedicalRecord.visit_date.desc()).offset(skip).limit(limit).all()


def get_medical_record_by_id(
    db: Session,
    record_id: int,
    current_user: User
) -> MedicalRecord:
    # دریافت اطلاعات پرونده با بررسی مالکیت
    record = db.query(MedicalRecord).filter(MedicalRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Medical record not found.")

    if current_user.role == UserRole.PET_OWNER.value:
        if record.pet.owner.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have access to this medical record."
            )

    return record


def create_medical_record(
    db: Session,
    record_in: MedicalRecordCreate,
    current_user: User
) -> MedicalRecord:
    # ثبت پرونده پزشکی جدید توسط پزشک یا ادمین
    # ۱. بررسی دسترسی نقش
    if current_user.role not in [UserRole.VETERINARIAN.value, UserRole.ADMIN.value]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only veterinarians or clinic admins can create medical records."
        )

    # ۲. تعیین دامپزشک معاینه‌کننده
    if current_user.role == UserRole.VETERINARIAN.value:
        vet = db.query(Veterinarian).filter(Veterinarian.user_id == current_user.id).first()
        if not vet:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Veterinarian profile not found.")
        vet_id = vet.id
    else:
        # ادمین می‌تونه دکتر رو مشخص کنه
        if record_in.veterinarian_id:
            vet = db.query(Veterinarian).filter(Veterinarian.id == record_in.veterinarian_id).first()
            if not vet:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Specified veterinarian not found.")
            vet_id = vet.id
        else:
            vet = db.query(Veterinarian).first()
            if not vet:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No veterinarian registered in system.")
            vet_id = vet.id

    # ۳. بررسی وجود پت
    pet = db.query(Pet).filter(Pet.id == record_in.pet_id).first()
    if not pet:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pet not found.")

    # ۴. اتصال به نوبت در صورت وجود و تغییر وضعیت نوبت به پایان‌یافته
    if record_in.appointment_id:
        appt = db.query(Appointment).filter(Appointment.id == record_in.appointment_id).first()
        if not appt:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found.")
        if appt.pet_id != pet.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Appointment does not match the specified pet."
            )
        appt.status = AppointmentStatus.COMPLETED.value

    # ۵. ایجاد رکورد جدید در دیتابیس
    record = MedicalRecord(
        pet_id=record_in.pet_id,
        veterinarian_id=vet_id,
        appointment_id=record_in.appointment_id,
        symptoms=record_in.symptoms.strip(),
        diagnosis=record_in.diagnosis.strip(),
        treatment=record_in.treatment.strip(),
        notes=record_in.notes.strip() if record_in.notes else None
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def update_medical_record(
    db: Session,
    record_id: int,
    record_in: MedicalRecordUpdate,
    current_user: User
) -> MedicalRecord:
    # ویرایش پرونده
    record = get_medical_record_by_id(db, record_id, current_user)

    if current_user.role == UserRole.PET_OWNER.value:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Pet owners cannot modify medical records.")

    if record_in.symptoms is not None:
        record.symptoms = record_in.symptoms.strip()
    if record_in.diagnosis is not None:
        record.diagnosis = record_in.diagnosis.strip()
    if record_in.treatment is not None:
        record.treatment = record_in.treatment.strip()
    if record_in.notes is not None:
        record.notes = record_in.notes.strip()

    db.commit()
    db.refresh(record)
    return record
