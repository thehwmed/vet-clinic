# تعریف و ایمپورت مدل‌های دیتابیس SQLAlchemy
from app.database.base import Base
from app.models.user import User, PetOwner, Veterinarian, UserRole
from app.models.pet import Pet, PetGender
from app.models.appointment import Appointment, AppointmentStatus
from app.models.medical_record import MedicalRecord
from app.models.vaccination import Vaccination
from app.models.prescription import Prescription
from app.models.clinic_setting import ClinicAISetting

__all__ = [
    "Base",
    "User",
    "PetOwner",
    "Veterinarian",
    "UserRole",
    "Pet",
    "PetGender",
    "Appointment",
    "AppointmentStatus",
    "MedicalRecord",
    "Vaccination",
    "Prescription",
    "ClinicAISetting",
]
