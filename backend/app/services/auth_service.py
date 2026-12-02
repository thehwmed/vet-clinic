from typing import Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User, PetOwner, Veterinarian, UserRole
from app.schemas.auth import UserRegister
from app.core.security import get_password_hash, verify_password


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    # Find a user by unique email
    return db.query(User).filter(User.email == email.lower().strip()).first()


def authenticate_user(db: Session, email: str, password: str) -> Optional[User]:
    # Authenticate with email and password
    user = get_user_by_email(db, email)
    if not user:
        return None
    if not verify_password(password, user.password_hash):
        return None
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User account is deactivated"
        )
    return user


def register_user(db: Session, user_in: UserRegister) -> User:
    # Register a new user and build a profile for the role
    # 1. Check the email is not a duplicate
    normalized_email = user_in.email.lower().strip()
    existing_user = get_user_by_email(db, normalized_email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email address already exists."
        )

    # 2. Normalize and validate the role
    role = user_in.role.lower().strip()
    valid_roles = [r.value for r in UserRole]
    if role not in valid_roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role. Must be one of: {', '.join(valid_roles)}"
        )

    # 3. Validate vet fields
    if role == UserRole.VETERINARIAN.value:
        if not user_in.specialty:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Specialty is required for veterinarians."
            )
        if not user_in.license_number:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="License number is required for veterinarians."
            )
        # Check the vet license number is not a duplicate
        existing_license = db.query(Veterinarian).filter(
            Veterinarian.license_number == user_in.license_number.strip()
        ).first()
        if existing_license:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A veterinarian with this license number already exists."
            )

    # 4. Hash the password and save to the DB
    hashed_password = get_password_hash(user_in.password)
    user = User(
        email=normalized_email,
        password_hash=hashed_password,
        role=role,
        is_active=True
    )
    db.add(user)
    db.flush()  # To get the new id

    # 5. Create a profile for the role
    if role == UserRole.PET_OWNER.value:
        pet_owner = PetOwner(
            user_id=user.id,
            first_name=user_in.first_name.strip(),
            last_name=user_in.last_name.strip(),
            phone=user_in.phone.strip(),
            address=user_in.address.strip() if user_in.address else None
        )
        db.add(pet_owner)
    elif role == UserRole.VETERINARIAN.value:
        vet = Veterinarian(
            user_id=user.id,
            first_name=user_in.first_name.strip(),
            last_name=user_in.last_name.strip(),
            phone=user_in.phone.strip(),
            specialty=user_in.specialty.strip(),
            license_number=user_in.license_number.strip()
        )
        db.add(vet)
    elif role == UserRole.ADMIN.value:
        # Admin also stores contact info in that table
        pet_owner = PetOwner(
            user_id=user.id,
            first_name=user_in.first_name.strip(),
            last_name=user_in.last_name.strip(),
            phone=user_in.phone.strip(),
            address=user_in.address.strip() if user_in.address else "Clinic Headquarters"
        )
        db.add(pet_owner)

    db.commit()
    db.refresh(user)
    return user
