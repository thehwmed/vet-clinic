from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserStatusUpdate(BaseModel):
    is_active: bool


class PetOwnerBase(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    phone: str = Field(..., min_length=5, max_length=20)
    address: Optional[str] = None


class PetOwnerUpdate(BaseModel):
    first_name: Optional[str] = Field(None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(None, min_length=1, max_length=100)
    phone: Optional[str] = Field(None, min_length=5, max_length=20)
    address: Optional[str] = None


class PetOwnerResponse(PetOwnerBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int


class VeterinarianBase(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    phone: str = Field(..., min_length=5, max_length=20)
    specialty: str = Field(..., min_length=2, max_length=150)
    license_number: str = Field(..., min_length=2, max_length=50)


class VeterinarianCreate(VeterinarianBase):
    email: EmailStr
    password: str = Field(..., min_length=6)


class VeterinarianUpdate(BaseModel):
    first_name: Optional[str] = Field(None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(None, min_length=1, max_length=100)
    phone: Optional[str] = Field(None, min_length=5, max_length=20)
    specialty: Optional[str] = Field(None, min_length=2, max_length=150)
    license_number: Optional[str] = Field(None, min_length=2, max_length=50)


class VeterinarianResponse(VeterinarianBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
