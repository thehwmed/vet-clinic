from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException, status

from app.models.user import User, UserRole, PetOwner
from app.models.pet import Pet, PetGender
from app.models.medical_record import MedicalRecord
from app.models.vaccination import Vaccination
from app.models.appointment import Appointment, AppointmentStatus
from app.schemas.pet import PetCreate, PetUpdate


def list_pets(
    db: Session,
    current_user: User,
    skip: int = 0,
    limit: int = 100,
    owner_id: Optional[int] = None,
    species: Optional[str] = None,
    search: Optional[str] = None
) -> List[Pet]:
    # List pets by role (owner sees only their own, others see all)
    query = db.query(Pet)

    if current_user.role == UserRole.PET_OWNER.value:
        owner = db.query(PetOwner).filter(PetOwner.user_id == current_user.id).first()
        if not owner:
            return []
        query = query.filter(Pet.owner_id == owner.id)
    else:
        # Admin or vet can filter by owner
        if owner_id is not None:
            query = query.filter(Pet.owner_id == owner_id)

    if species:
        query = query.filter(Pet.species.ilike(f"%{species.strip()}%"))

    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Pet.name.ilike(search_fmt),
                Pet.breed.ilike(search_fmt),
            )
        )

    return query.order_by(Pet.id.desc()).offset(skip).limit(limit).all()


def get_pet_by_id(db: Session, pet_id: int, current_user: User) -> Pet:
    # Get one pet and check access
    pet = db.query(Pet).filter(Pet.id == pet_id).first()
    if not pet:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pet not found.")

    if current_user.role == UserRole.PET_OWNER.value:
        if pet.owner.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to access this pet."
            )

    return pet


def create_pet(db: Session, pet_in: PetCreate, current_user: User) -> Pet:
    # Register a new pet
    if current_user.role == UserRole.PET_OWNER.value:
        owner = db.query(PetOwner).filter(PetOwner.user_id == current_user.id).first()
        if not owner:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Pet Owner profile not found."
            )
        target_owner_id = owner.id
    else:
        # If a vet or admin registers, the owner id must be set
        if not pet_in.owner_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="owner_id is required."
            )
        owner = db.query(PetOwner).filter(PetOwner.id == pet_in.owner_id).first()
        if not owner:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Specified Pet Owner not found."
            )
        target_owner_id = owner.id

    # Check gender
    normalized_gender = pet_in.gender.lower().strip()
    if normalized_gender not in [g.value for g in PetGender]:
        normalized_gender = PetGender.MALE.value

    pet = Pet(
        owner_id=target_owner_id,
        name=pet_in.name.strip(),
        species=pet_in.species.strip(),
        breed=pet_in.breed.strip() if pet_in.breed else None,
        gender=normalized_gender,
        birth_date=pet_in.birth_date,
        weight=pet_in.weight,
        notes=pet_in.notes.strip() if pet_in.notes else None
    )
    db.add(pet)
    db.commit()
    db.refresh(pet)
    return pet


def update_pet(db: Session, pet_id: int, pet_in: PetUpdate, current_user: User) -> Pet:
    # Edit a pet
    pet = get_pet_by_id(db, pet_id, current_user)

    if pet_in.name is not None:
        pet.name = pet_in.name.strip()
    if pet_in.species is not None:
        pet.species = pet_in.species.strip()
    if pet_in.breed is not None:
        pet.breed = pet_in.breed.strip()
    if pet_in.gender is not None:
        norm_gender = pet_in.gender.lower().strip()
        if norm_gender in [g.value for g in PetGender]:
            pet.gender = norm_gender
    if pet_in.birth_date is not None:
        pet.birth_date = pet_in.birth_date
    if pet_in.weight is not None:
        pet.weight = pet_in.weight
    if pet_in.notes is not None:
        pet.notes = pet_in.notes.strip()

    db.commit()
    db.refresh(pet)
    return pet


def delete_pet(db: Session, pet_id: int, current_user: User) -> dict:
    # Delete a pet only if it has no record, vaccine or live appointment
    pet = get_pet_by_id(db, pet_id, current_user)

    # Must have no medical record
    medical_count = db.query(MedicalRecord).filter(MedicalRecord.pet_id == pet.id).count()
    if medical_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete pet with existing medical records to preserve medical history."
        )

    # Must have no vaccine
    vaccination_count = db.query(Vaccination).filter(Vaccination.pet_id == pet.id).count()
    if vaccination_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete pet with recorded vaccinations."
        )

    # Must have no live appointment
    active_appts = db.query(Appointment).filter(
        Appointment.pet_id == pet.id,
        Appointment.status.in_([AppointmentStatus.PENDING.value, AppointmentStatus.CONFIRMED.value])
    ).count()
    if active_appts > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete pet with active or upcoming appointments."
        )

    db.delete(pet)
    db.commit()
    return {"message": "Pet deleted successfully", "id": pet_id}
