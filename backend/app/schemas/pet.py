from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict
from app.models.pet import PetGender


class PetBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, description="Pet name")
    species: str = Field(..., min_length=1, max_length=50, description="Species (Dog, Cat, Bird, etc.)")
    breed: Optional[str] = Field(None, max_length=100, description="Breed")
    gender: str = Field(PetGender.MALE.value, description="Gender: male or female")
    birth_date: Optional[date] = None
    weight: Optional[float] = Field(None, ge=0.0, description="Weight in kg")
    notes: Optional[str] = None


class PetCreate(PetBase):
    owner_id: Optional[int] = Field(None, description="Owner ID (Required for Admin, ignored for Pet Owner)")


class PetUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    species: Optional[str] = Field(None, min_length=1, max_length=50)
    breed: Optional[str] = Field(None, max_length=100)
    gender: Optional[str] = None
    birth_date: Optional[date] = None
    weight: Optional[float] = Field(None, ge=0.0)
    notes: Optional[str] = None


class PetOwnerSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    phone: str


class PetResponse(PetBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    owner_id: int
    created_at: datetime
    owner: Optional[PetOwnerSummary] = None
