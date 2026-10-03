from typing import Dict, List, Optional
from pydantic import BaseModel
from app.schemas.appointment import AppointmentResponse
from app.schemas.medical_record import MedicalRecordResponse
from app.schemas.pet import PetResponse


class AdminDashboardStats(BaseModel):
    total_users: int
    total_veterinarians: int
    total_pet_owners: int
    total_pets: int
    total_appointments: int
    appointments_by_status: Dict[str, int]
    recent_appointments: List[AppointmentResponse] = []


class VetDashboardStats(BaseModel):
    veterinarian_name: str
    total_treated_pets: int
    today_appointments: List[AppointmentResponse] = []
    upcoming_appointments: List[AppointmentResponse] = []
    recent_medical_records: List[MedicalRecordResponse] = []


class VaccinationStatusCount(BaseModel):
    upcoming: int = 0
    overdue: int = 0
    completed: int = 0


class PetOwnerDashboardStats(BaseModel):
    owner_name: str
    my_pets: List[PetResponse] = []
    my_upcoming_appointments: List[AppointmentResponse] = []
    latest_medical_records: List[MedicalRecordResponse] = []
    vaccination_summary: VaccinationStatusCount = VaccinationStatusCount()


class DashboardResponse(BaseModel):
    role: str
    admin_stats: Optional[AdminDashboardStats] = None
    vet_stats: Optional[VetDashboardStats] = None
    owner_stats: Optional[PetOwnerDashboardStats] = None
