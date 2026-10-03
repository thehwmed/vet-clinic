from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict
from app.schemas.medical_record import PetBrief


class PrescriptionCreate(BaseModel):
    medical_record_id: int
    medicine_name: str = Field(..., min_length=2, max_length=150, description="Medicine name")
    dosage: str = Field(..., min_length=1, max_length=100, description="Dosage (e.g. 250mg, 1 tablet)")
    frequency: str = Field(..., min_length=1, max_length=100, description="Frequency (e.g. Every 8 hours)")
    duration: str = Field(..., min_length=1, max_length=100, description="Duration (e.g. 5 days)")
    instructions: Optional[str] = Field(None, description="Detailed instructions (e.g. Give after food)")


class PrescriptionUpdate(BaseModel):
    medicine_name: Optional[str] = Field(None, min_length=2, max_length=150)
    dosage: Optional[str] = Field(None, min_length=1, max_length=100)
    frequency: Optional[str] = Field(None, min_length=1, max_length=100)
    duration: Optional[str] = Field(None, min_length=1, max_length=100)
    instructions: Optional[str] = None


class MedicalRecordBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    pet_id: int
    diagnosis: str
    visit_date: datetime
    pet: Optional[PetBrief] = None


class PrescriptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    medical_record_id: int
    medicine_name: str
    dosage: str
    frequency: str
    duration: str
    instructions: Optional[str] = None
    medical_record: Optional[MedicalRecordBrief] = None
