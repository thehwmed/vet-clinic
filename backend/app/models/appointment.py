import enum
from sqlalchemy import Column, Integer, String, Date, Time, DateTime, ForeignKey, Text, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class AppointmentStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    pet_id = Column(Integer, ForeignKey("pets.id", ondelete="CASCADE"), nullable=False, index=True)
    veterinarian_id = Column(Integer, ForeignKey("veterinarians.id", ondelete="RESTRICT"), nullable=False, index=True)
    appointment_date = Column(Date, nullable=False, index=True)
    appointment_time = Column(Time, nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(String(30), nullable=False, default=AppointmentStatus.PENDING.value)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # جلوگیری از تداخل نوبت برای یک دامپزشک در یک تاریخ و ساعت مشخص
    __table_args__ = (
        UniqueConstraint(
            "veterinarian_id",
            "appointment_date",
            "appointment_time",
            name="uq_vet_appointment_slot"
        ),
    )

    # ارتباط با سایر مدل‌ها
    pet = relationship("Pet", back_populates="appointments")
    veterinarian = relationship("Veterinarian", back_populates="appointments")
    medical_record = relationship("MedicalRecord", back_populates="appointment", uselist=False)
