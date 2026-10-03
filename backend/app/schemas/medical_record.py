from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict


class MedicalRecordCreate(BaseModel):
    pet_id: int
    veterinarian_id: Optional[int] = Field(None, description="Veterinarian ID (Used if created by Admin)")
    appointment_id: Optional[int] = None
    symptoms: str = Field(..., min_length=2, description="Observed clinical symptoms")
    diagnosis: str = Field(..., min_length=2, description="Veterinary diagnosis")
    treatment: str = Field(..., min_length=2, description="Treatment plan and procedures")
    notes: Optional[str] = None


class MedicalRecordUpdate(BaseModel):
    symptoms: Optional[str] = None
    diagnosis: Optional[str] = None
    treatment: Optional[str] = None
    notes: Optional[str] = None


class VetBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    specialty: str


class PetBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    species: str
    breed: Optional[str] = None
    gender: Optional[str] = None


class PrescriptionSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    medicine_name: str
    dosage: str
    frequency: str
    duration: str
    instructions: Optional[str] = None


class MedicalRecordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    pet_id: int
    veterinarian_id: int
    appointment_id: Optional[int] = None
    visit_date: datetime
    symptoms: str
    diagnosis: str
    treatment: str
    notes: Optional[str] = None
    veterinarian: Optional[VetBrief] = None
    pet: Optional[PetBrief] = None
    prescriptions: List[PrescriptionSummary] = []
