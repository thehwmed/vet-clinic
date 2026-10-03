from datetime import date
from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User, UserRole, PetOwner, Veterinarian
from app.models.pet import Pet
from app.models.vaccination import Vaccination
from app.schemas.vaccination import VaccinationCreate, VaccinationUpdate


def list_vaccinations(
    db: Session,
    current_user: User,
    skip: int = 0,
    limit: int = 100,
    pet_id: Optional[int] = None,
    status_filter: Optional[str] = None
) -> List[Vaccination]:
    # لیست واکسن‌ها (صاحب فقط واکسن‌های پت خودشو می‌بینه)
    query = db.query(Vaccination).join(Pet)

    if current_user.role == UserRole.PET_OWNER.value:
        owner = db.query(PetOwner).filter(PetOwner.user_id == current_user.id).first()
        if not owner:
            return []
        query = query.filter(Pet.owner_id == owner.id)

    if pet_id is not None:
        query = query.filter(Vaccination.pet_id == pet_id)

    today = date.today()
    if status_filter:
        norm_status = status_filter.lower().strip()
        if norm_status == "completed":
            query = query.filter(Vaccination.next_due_date.is_(None))
        elif norm_status == "overdue":
            query = query.filter(Vaccination.next_due_date.isnot(None), Vaccination.next_due_date < today)
        elif norm_status == "upcoming":
            query = query.filter(Vaccination.next_due_date.isnot(None), Vaccination.next_due_date >= today)

    return query.order_by(Vaccination.vaccination_date.desc()).offset(skip).limit(limit).all()


def get_vaccination_by_id(
    db: Session,
    vaccination_id: int,
    current_user: User
) -> Vaccination:
    # دریافت سابقه واکسن بر اساس آیدی
    vac = db.query(Vaccination).filter(Vaccination.id == vaccination_id).first()
    if not vac:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vaccination record not found.")

    if current_user.role == UserRole.PET_OWNER.value:
        if vac.pet.owner.user_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    return vac


def create_vaccination(
    db: Session,
    vac_in: VaccinationCreate,
    current_user: User
) -> Vaccination:
    # ثبت واکسیناسیون توسط پزشک یا ادمین
    if current_user.role not in [UserRole.VETERINARIAN.value, UserRole.ADMIN.value]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only veterinarians or clinic admins can record vaccinations."
        )

    # پیدا کردن آیدی پزشک
    if current_user.role == UserRole.VETERINARIAN.value:
        vet = db.query(Veterinarian).filter(Veterinarian.user_id == current_user.id).first()
        if not vet:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Veterinarian profile not found.")
        vet_id = vet.id
    else:
        vet = db.query(Veterinarian).first()
        if not vet:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No veterinarian registered in system.")
        vet_id = vet.id

    # بررسی پت
    pet = db.query(Pet).filter(Pet.id == vac_in.pet_id).first()
    if not pet:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pet not found.")

    if vac_in.next_due_date and vac_in.next_due_date < vac_in.vaccination_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Next due date cannot be earlier than vaccination administration date."
        )

    vac = Vaccination(
        pet_id=vac_in.pet_id,
        veterinarian_id=vet_id,
        vaccine_name=vac_in.vaccine_name.strip(),
        vaccination_date=vac_in.vaccination_date,
        next_due_date=vac_in.next_due_date,
        notes=vac_in.notes.strip() if vac_in.notes else None
    )
    db.add(vac)
    db.commit()
    db.refresh(vac)
    return vac


def update_vaccination(
    db: Session,
    vaccination_id: int,
    vac_in: VaccinationUpdate,
    current_user: User
) -> Vaccination:
    # ویرایش سابقه واکسن
    vac = get_vaccination_by_id(db, vaccination_id, current_user)

    if current_user.role == UserRole.PET_OWNER.value:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Pet owners cannot modify vaccination records.")

    if vac_in.vaccine_name is not None:
        vac.vaccine_name = vac_in.vaccine_name.strip()
    if vac_in.vaccination_date is not None:
        vac.vaccination_date = vac_in.vaccination_date
    if vac_in.next_due_date is not None:
        vac.next_due_date = vac_in.next_due_date
    if vac_in.notes is not None:
        vac.notes = vac_in.notes.strip()

    db.commit()
    db.refresh(vac)
    return vac


def delete_vaccination(
    db: Session,
    vaccination_id: int,
    current_user: User
) -> dict:
    # حذف رکورد واکسن توسط کادر کلینیک
    vac = get_vaccination_by_id(db, vaccination_id, current_user)
    if current_user.role == UserRole.PET_OWNER.value:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    db.delete(vac)
    db.commit()
    return {"message": "Vaccination record deleted successfully", "id": vaccination_id}
