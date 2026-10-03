from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User, UserRole
from app.schemas.auth import UserResponse
from app.schemas.user import (
    UserStatusUpdate,
    VeterinarianCreate,
    VeterinarianUpdate,
    VeterinarianResponse,
    PetOwnerUpdate,
    PetOwnerResponse,
)
from app.core.dependencies import (
    get_current_active_user,
    require_admin,
    require_vet_or_admin,
    require_any_authenticated,
)
from app.services import user_service

router = APIRouter(tags=["Users, Veterinarians & Pet Owners"])


# مدیریت کاربران (مخصوص ادمین)
@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    role: Optional[str] = Query(None, description="Filter by role: admin, veterinarian, pet_owner"),
    search: Optional[str] = Query(None, description="Search by email"),
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    return user_service.list_users(db, skip=skip, limit=limit, role=role, search=search)


@router.get("/users/{user_id}", response_model=UserResponse)
def get_single_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    if current_user.role != UserRole.ADMIN.value and current_user.id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")
    return user_service.get_user_by_id(db, user_id)


# تغییر وضعیت فعال/غیرفعال کاربر توسط ادمین
@router.put("/users/{user_id}/status", response_model=UserResponse)
def toggle_user_active_status(
    user_id: int,
    status_in: UserStatusUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    return user_service.update_user_status(db, user_id, status_in.is_active)


# مدیریت دامپزشکان
@router.get("/veterinarians", response_model=List[VeterinarianResponse])
def list_veterinarians(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    search: Optional[str] = Query(None, description="Search by name, specialty or license"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return user_service.list_veterinarians(db, skip=skip, limit=limit, search=search)


@router.get("/veterinarians/{vet_id}", response_model=VeterinarianResponse)
def get_veterinarian(
    vet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return user_service.get_veterinarian_by_id(db, vet_id)


# تعریف دامپزشک جدید توسط ادمین
@router.post("/veterinarians", response_model=VeterinarianResponse, status_code=status.HTTP_201_CREATED)
def create_veterinarian(
    vet_in: VeterinarianCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    return user_service.create_veterinarian(db, vet_in)


# ویرایش مشخصات دامپزشک
@router.put("/veterinarians/{vet_id}", response_model=VeterinarianResponse)
def update_veterinarian(
    vet_id: int,
    vet_in: VeterinarianUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return user_service.update_veterinarian(db, vet_id, vet_in, current_user)


# مدیریت صاحبان حیوانات
@router.get("/pet-owners", response_model=List[PetOwnerResponse])
def list_pet_owners(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    search: Optional[str] = Query(None, description="Search by name or phone"),
    db: Session = Depends(get_db),
    auth_user: User = Depends(require_vet_or_admin)
):
    return user_service.list_pet_owners(db, skip=skip, limit=limit, search=search)


@router.get("/pet-owners/{owner_id}", response_model=PetOwnerResponse)
def get_pet_owner(
    owner_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    owner = user_service.get_pet_owner_by_id(db, owner_id)
    if current_user.role == UserRole.PET_OWNER.value and current_user.id != owner.user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")
    return owner


# ویرایش پروفایل صاحب حیوان
@router.put("/pet-owners/{owner_id}", response_model=PetOwnerResponse)
def update_pet_owner(
    owner_id: int,
    owner_in: PetOwnerUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return user_service.update_pet_owner(db, owner_id, owner_in, current_user)
