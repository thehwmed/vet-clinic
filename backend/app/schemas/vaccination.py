from datetime import date
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict, computed_field
from app.schemas.appointment import PetSummary, VeterinarianSummary


class VaccinationCreate(BaseModel):
    pet_id: int
    vaccine_name: str = Field(..., min_length=2, max_length=150, description="Vaccine commercial or generic name")
    vaccination_date: date
    next_due_date: Optional[date] = None
    notes: Optional[str] = None


class VaccinationUpdate(BaseModel):
    vaccine_name: Optional[str] = Field(None, min_length=2, max_length=150)
    vaccination_date: Optional[date] = None
    next_due_date: Optional[date] = None
    notes: Optional[str] = None


class VaccinationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    pet_id: int
    veterinarian_id: int
    vaccine_name: str
    vaccination_date: date
    next_due_date: Optional[date] = None
    notes: Optional[str] = None
    pet: Optional[PetSummary] = None
    veterinarian: Optional[VeterinarianSummary] = None

    @computed_field
    def status(self) -> str:
        # محاسبه وضعیت واکسیناسیون بر اساس تاریخ نوبت بعدی
        if not self.next_due_date:
            return "completed"
        today = date.today()
        if self.next_due_date < today:
            return "overdue"
        return "upcoming"
