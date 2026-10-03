from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User, UserRole
from app.schemas.search import GlobalSearchResult
from app.core.dependencies import require_any_authenticated
from app.services import pet_service, user_service

router = APIRouter(prefix="/search", tags=["Global Search & Filtering"])


@router.get("/global", response_model=GlobalSearchResult)
def search_global(
    q: str = Query(..., min_length=1, description="Search term for pets, owners, or veterinarians"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    # سرچ کلی سامانه برای هدر (حیوانات، دکترها و صاحبان پت)
    # ۱. سرچ در حیوانات
    pets = pet_service.list_pets(db, current_user=current_user, search=q, limit=10)

    # ۲. سرچ در دامپزشکان
    vets = user_service.list_veterinarians(db, search=q, limit=10)

    # ۳. سرچ در صاحبان حیوانات (فقط برای دکتر و ادمین)
    owners = []
    if current_user.role in [UserRole.ADMIN.value, UserRole.VETERINARIAN.value]:
        owners = user_service.list_pet_owners(db, search=q, limit=10)

    return GlobalSearchResult(
        pets=pets,
        owners=owners,
        veterinarians=vets
    )
