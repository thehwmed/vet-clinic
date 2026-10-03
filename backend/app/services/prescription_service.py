from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User, UserRole, PetOwner
from app.models.pet import Pet
from app.models.medical_record import MedicalRecord
from app.models.prescription import Prescription
from app.schemas.prescription import PrescriptionCreate, PrescriptionUpdate


def list_prescriptions(
    db: Session,
    current_user: User,
    skip: int = 0,
    limit: int = 100,
    medical_record_id: Optional[int] = None,
    pet_id: Optional[int] = None
) -> List[Prescription]:
    # لیست نسخه‌ها با بررسی سطح دسترسی کاربر
    # صاحب پت فقط نسخه‌های حیوان خودش رو می‌بینه ولی دکتر و ادمین همه رو می‌تونن ببینن
    query = db.query(Prescription).join(MedicalRecord).join(Pet)

    if current_user.role == UserRole.PET_OWNER.value:
        owner = db.query(PetOwner).filter(PetOwner.user_id == current_user.id).first()
        if not owner:
            return []
        query = query.filter(Pet.owner_id == owner.id)

    if medical_record_id is not None:
        query = query.filter(Prescription.medical_record_id == medical_record_id)

    if pet_id is not None:
        query = query.filter(MedicalRecord.pet_id == pet_id)

    return query.order_by(Prescription.id.desc()).offset(skip).limit(limit).all()


def get_prescription_by_id(
    db: Session,
    prescription_id: int,
    current_user: User
) -> Prescription:
    # دریافت اطلاعات یک نسخه و چک کردن دسترسی صاحب پت
    presc = db.query(Prescription).filter(Prescription.id == prescription_id).first()
    if not presc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prescription not found.")

    if current_user.role == UserRole.PET_OWNER.value:
        if presc.medical_record.pet.owner.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have access to this prescription."
            )

    return presc


def create_prescription(
    db: Session,
    presc_in: PrescriptionCreate,
    current_user: User
) -> Prescription:
    # ثبت نسخه جدید برای پرونده پزشکی (فقط توسط دامپزشک یا ادمین)
    if current_user.role not in [UserRole.VETERINARIAN.value, UserRole.ADMIN.value]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only veterinarians or clinic admins can issue prescriptions."
        )

    # بررسی معتبر بودن پرونده پزشکی
    record = db.query(MedicalRecord).filter(MedicalRecord.id == presc_in.medical_record_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Medical record not found.")

    presc = Prescription(
        medical_record_id=presc_in.medical_record_id,
        medicine_name=presc_in.medicine_name.strip(),
        dosage=presc_in.dosage.strip(),
        frequency=presc_in.frequency.strip(),
        duration=presc_in.duration.strip(),
        instructions=presc_in.instructions.strip() if presc_in.instructions else None
    )
    db.add(presc)
    db.commit()
    db.refresh(presc)
    return presc


def update_prescription(
    db: Session,
    prescription_id: int,
    presc_in: PrescriptionUpdate,
    current_user: User
) -> Prescription:
    # ویرایش مشخصات نسخه
    presc = get_prescription_by_id(db, prescription_id, current_user)

    if current_user.role == UserRole.PET_OWNER.value:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Pet owners cannot modify prescriptions.")

    if presc_in.medicine_name is not None:
        presc.medicine_name = presc_in.medicine_name.strip()
    if presc_in.dosage is not None:
        presc.dosage = presc_in.dosage.strip()
    if presc_in.frequency is not None:
        presc.frequency = presc_in.frequency.strip()
    if presc_in.duration is not None:
        presc.duration = presc_in.duration.strip()
    if presc_in.instructions is not None:
        presc.instructions = presc_in.instructions.strip()

    db.commit()
    db.refresh(presc)
    return presc


def delete_prescription(
    db: Session,
    prescription_id: int,
    current_user: User
) -> dict:
    # حذف نسخه توسط دامپزشک یا ادمین
    presc = get_prescription_by_id(db, prescription_id, current_user)
    if current_user.role == UserRole.PET_OWNER.value:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    db.delete(presc)
    db.commit()
    return {"message": "Prescription deleted successfully", "id": prescription_id}
