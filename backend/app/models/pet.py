import enum
from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class PetGender(str, enum.Enum):
    MALE = "male"
    FEMALE = "female"


class Pet(Base):
    __tablename__ = "pets"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("pet_owners.id", ondelete="RESTRICT"), nullable=False, index=True)
    name = Column(String(100), nullable=False)
    species = Column(String(50), nullable=False)  # سگ، گربه، پرنده و...
    breed = Column(String(100), nullable=True)
    gender = Column(String(20), nullable=False, default=PetGender.MALE.value)
    birth_date = Column(Date, nullable=True)
    weight = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # ارتباط با سایر مدل‌ها
    owner = relationship("PetOwner", back_populates="pets")
    appointments = relationship("Appointment", back_populates="pet", cascade="all, delete-orphan")
    medical_records = relationship("MedicalRecord", back_populates="pet")
    vaccinations = relationship("Vaccination", back_populates="pet")
