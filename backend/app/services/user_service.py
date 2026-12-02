from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException, status

from app.models.user import User, UserRole, PetOwner, Veterinarian
from app.schemas.user import (
    VeterinarianCreate,
    VeterinarianUpdate,
    PetOwnerUpdate,
)
from app.core.security import get_password_hash


def list_users(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    role: Optional[str] = None,
    search: Optional[str] = None
) -> List[User]:
    # List all users with filters (admin only)
    query = db.query(User)
    if role:
        query = query.filter(User.role == role.lower().strip())
    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.filter(User.email.ilike(search_fmt))
    return query.order_by(User.id.desc()).offset(skip).limit(limit).all()


def get_user_by_id(db: Session, user_id: int) -> User:
    # Get one user by id
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user


def update_user_status(db: Session, user_id: int, is_active: bool) -> User:
    # Enable or disable a user
    user = get_user_by_id(db, user_id)
    user.is_active = is_active
    db.commit()
    db.refresh(user)
    return user


# Vet methods
def list_veterinarians(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None
) -> List[Veterinarian]:
    # List all active vets
    query = db.query(Veterinarian).join(User).filter(User.is_active.is_(True))
    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Veterinarian.first_name.ilike(search_fmt),
                Veterinarian.last_name.ilike(search_fmt),
                Veterinarian.specialty.ilike(search_fmt),
                Veterinarian.license_number.ilike(search_fmt),
            )
        )
    return query.order_by(Veterinarian.id.asc()).offset(skip).limit(limit).all()


def get_veterinarian_by_id(db: Session, vet_id: int) -> Veterinarian:
    # Get one vet
    vet = db.query(Veterinarian).filter(Veterinarian.id == vet_id).first()
    if not vet:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Veterinarian not found")
    return vet


def create_veterinarian(db: Session, vet_in: VeterinarianCreate) -> Veterinarian:
    # Add a new vet (admin)
    normalized_email = vet_in.email.lower().strip()
    existing_user = db.query(User).filter(User.email == normalized_email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email already exists."
        )

    existing_license = db.query(Veterinarian).filter(
        Veterinarian.license_number == vet_in.license_number.strip()
    ).first()
    if existing_license:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A veterinarian with this license number already exists."
        )

    # Create the user row in the main table
    user = User(
        email=normalized_email,
        password_hash=get_password_hash(vet_in.password),
        role=UserRole.VETERINARIAN.value,
        is_active=True
    )
    db.add(user)
    db.flush()

    # Build the vet profile
    vet = Veterinarian(
        user_id=user.id,
        first_name=vet_in.first_name.strip(),
        last_name=vet_in.last_name.strip(),
        phone=vet_in.phone.strip(),
        specialty=vet_in.specialty.strip(),
        license_number=vet_in.license_number.strip()
    )
    db.add(vet)
    db.commit()
    db.refresh(vet)
    return vet


def update_veterinarian(
    db: Session,
    vet_id: int,
    vet_in: VeterinarianUpdate,
    current_user: User
) -> Veterinarian:
    # Edit a vet (by the vet or the admin)
    vet = get_veterinarian_by_id(db, vet_id)
    if current_user.role != UserRole.ADMIN.value and current_user.id != vet.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own profile."
        )

    if vet_in.license_number and vet_in.license_number.strip() != vet.license_number:
        # Check the new license number is not a duplicate
        existing_license = db.query(Veterinarian).filter(
            Veterinarian.license_number == vet_in.license_number.strip()
        ).first()
        if existing_license and existing_license.id != vet.id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="License number is already in use."
            )
        vet.license_number = vet_in.license_number.strip()

    if vet_in.first_name:
        vet.first_name = vet_in.first_name.strip()
    if vet_in.last_name:
        vet.last_name = vet_in.last_name.strip()
    if vet_in.phone:
        vet.phone = vet_in.phone.strip()
    if vet_in.specialty:
        vet.specialty = vet_in.specialty.strip()

    db.commit()
    db.refresh(vet)
    return vet


# Pet owner methods
def list_pet_owners(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None
) -> List[PetOwner]:
    # List pet owners for admin and vets
    query = db.query(PetOwner)
    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.filter(
            or_(
                PetOwner.first_name.ilike(search_fmt),
                PetOwner.last_name.ilike(search_fmt),
                PetOwner.phone.ilike(search_fmt),
            )
        )
    return query.order_by(PetOwner.id.asc()).offset(skip).limit(limit).all()


def get_pet_owner_by_id(db: Session, owner_id: int) -> PetOwner:
    # Get one pet owner
    owner = db.query(PetOwner).filter(PetOwner.id == owner_id).first()
    if not owner:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pet owner not found")
    return owner


def update_pet_owner(
    db: Session,
    owner_id: int,
    owner_in: PetOwnerUpdate,
    current_user: User
) -> PetOwner:
    # Edit a pet owner (by self or admin)
    owner = get_pet_owner_by_id(db, owner_id)
    if current_user.role != UserRole.ADMIN.value and current_user.id != owner.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own profile."
        )

    if owner_in.first_name:
        owner.first_name = owner_in.first_name.strip()
    if owner_in.last_name:
        owner.last_name = owner_in.last_name.strip()
    if owner_in.phone:
        owner.phone = owner_in.phone.strip()
    if owner_in.address is not None:
        owner.address = owner_in.address.strip()

    db.commit()
    db.refresh(owner)
    return owner
