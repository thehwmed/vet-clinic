from fastapi import APIRouter, Depends
from app.core.dependencies import (
    require_admin,
    require_veterinarian,
    require_pet_owner,
    require_vet_or_admin,
)
from app.models.user import User

router = APIRouter(prefix="/rbac", tags=["Role-Based Access Control Checks"])

# روت‌های تست سطح دسترسی برای نقش‌های مختلف
@router.get("/admin-only")
def test_admin_access(current_user: User = Depends(require_admin)):
    return {
        "message": "Welcome Admin",
        "user_id": current_user.id,
        "role": current_user.role
    }


@router.get("/vet-only")
def test_vet_access(current_user: User = Depends(require_veterinarian)):
    return {
        "message": "Welcome Veterinarian",
        "user_id": current_user.id,
        "role": current_user.role
    }


@router.get("/owner-only")
def test_owner_access(current_user: User = Depends(require_pet_owner)):
    return {
        "message": "Welcome Pet Owner",
        "user_id": current_user.id,
        "role": current_user.role
    }


@router.get("/vet-or-admin")
def test_vet_or_admin_access(current_user: User = Depends(require_vet_or_admin)):
    return {
        "message": "Authorized for Vet or Admin",
        "user_id": current_user.id,
        "role": current_user.role
    }
