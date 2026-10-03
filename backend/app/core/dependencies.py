from typing import Generator, Optional, List, Callable
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import decode_access_token
from app.database.database import get_db
from app.models.user import User, UserRole, PetOwner, Veterinarian

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/token")


def get_current_user(
    db: Session = Depends(get_db),
    token: str = Depends(oauth2_scheme)
) -> User:
    # بررسی توکن و پیدا کردن کاربر از دیتابیس
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    payload = decode_access_token(token)
    if not payload:
        raise credentials_exception
        
    user_id: Optional[str] = payload.get("sub")
    if user_id is None:
        raise credentials_exception

    try:
        user_id_int = int(user_id)
    except ValueError:
        raise credentials_exception

    user = db.query(User).filter(User.id == user_id_int).first()
    if user is None:
        raise credentials_exception
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user account"
        )
    return user


def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    # بررسی فعال بودن اکانت کاربر
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )
    return current_user


class RoleChecker:
    # کلاس کمکی برای چک کردن دسترسی نقش کاربر
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, current_user: User = Depends(get_current_active_user)) -> User:
        if current_user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Operation not permitted. Required role: {', '.join(self.allowed_roles)}"
            )
        return current_user


# تعریف دسترسی‌ها برای استفاده در روت‌ها
require_admin = RoleChecker([UserRole.ADMIN.value])
require_veterinarian = RoleChecker([UserRole.VETERINARIAN.value])
require_pet_owner = RoleChecker([UserRole.PET_OWNER.value])
require_vet_or_admin = RoleChecker([UserRole.VETERINARIAN.value, UserRole.ADMIN.value])
require_any_authenticated = RoleChecker([UserRole.ADMIN.value, UserRole.VETERINARIAN.value, UserRole.PET_OWNER.value])


def get_current_veterinarian_profile(
    current_user: User = Depends(require_veterinarian),
    db: Session = Depends(get_db)
) -> Veterinarian:
    # گرفتن اطلاعات پروفایل دکتر
    vet = db.query(Veterinarian).filter(Veterinarian.user_id == current_user.id).first()
    if not vet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Veterinarian profile not found."
        )
    return vet


def get_current_pet_owner_profile(
    current_user: User = Depends(require_pet_owner),
    db: Session = Depends(get_db)
) -> PetOwner:
    # گرفتن اطلاعات پروفایل صاحب پت
    owner = db.query(PetOwner).filter(PetOwner.user_id == current_user.id).first()
    if not owner:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pet Owner profile not found."
        )
    return owner
