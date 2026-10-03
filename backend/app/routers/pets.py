from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User
from app.schemas.pet import PetCreate, PetUpdate, PetResponse
from app.core.dependencies import require_any_authenticated
from app.services import pet_service

router = APIRouter(prefix="/pets", tags=["Pets Management"])


# گرفتن لیست پت‌ها با فیلتر گونه، صاحب و سرچ نام یا نژاد
@router.get("", response_model=List[PetResponse])
def get_pets(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    owner_id: Optional[int] = Query(None, description="Filter by owner ID (Admin/Vet only)"),
    species: Optional[str] = Query(None, description="Filter by species (e.g. Dog, Cat)"),
    search: Optional[str] = Query(None, description="Search by pet name or breed"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return pet_service.list_pets(
        db,
        current_user=current_user,
        skip=skip,
        limit=limit,
        owner_id=owner_id,
        species=species,
        search=search
    )


# ثبت پت جدید
@router.post("", response_model=PetResponse, status_code=status.HTTP_201_CREATED)
def create_pet(
    pet_in: PetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return pet_service.create_pet(db, pet_in=pet_in, current_user=current_user)


# گرفتن مشخصات یک پت
@router.get("/{pet_id}", response_model=PetResponse)
def get_pet(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return pet_service.get_pet_by_id(db, pet_id=pet_id, current_user=current_user)


# ویرایش مشخصات پت
@router.put("/{pet_id}", response_model=PetResponse)
def update_pet(
    pet_id: int,
    pet_in: PetUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return pet_service.update_pet(db, pet_id=pet_id, pet_in=pet_in, current_user=current_user)


# حذف پت
@router.delete("/{pet_id}")
def delete_pet(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    return pet_service.delete_pet(db, pet_id=pet_id, current_user=current_user)
