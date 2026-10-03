from datetime import date, time, datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict
from app.models.appointment import AppointmentStatus


class AppointmentCreate(BaseModel):
    pet_id: int
    veterinarian_id: int
    appointment_date: date
    appointment_time: time
    reason: str = Field(..., min_length=3, max_length=500, description="Reason for visit")
    notes: Optional[str] = None


class AppointmentStatusUpdate(BaseModel):
    status: str = Field(..., description="pending, confirmed, completed, cancelled")
    notes: Optional[str] = None


class PetSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    species: str
    breed: Optional[str] = None


class VeterinarianSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    specialty: str
    phone: str


class AppointmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    pet_id: int
    veterinarian_id: int
    appointment_date: date
    appointment_time: time
    reason: str
    status: str
    notes: Optional[str] = None
    created_at: datetime
    pet: Optional[PetSummary] = None
    veterinarian: Optional[VeterinarianSummary] = None
