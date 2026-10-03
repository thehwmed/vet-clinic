import enum
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class UserRole(str, enum.Enum):
    ADMIN = "admin"
    VETERINARIAN = "veterinarian"
    PET_OWNER = "pet_owner"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default=UserRole.PET_OWNER.value)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # ارتباط یک‌به‌یک با پروفایل‌ها
    pet_owner = relationship("PetOwner", back_populates="user", uselist=False, cascade="all, delete-orphan")
    veterinarian = relationship("Veterinarian", back_populates="user", uselist=False, cascade="all, delete-orphan")


class PetOwner(Base):
    __tablename__ = "pet_owners"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=False)
    address = Column(Text, nullable=True)

    user = relationship("User", back_populates="pet_owner")
    pets = relationship("Pet", back_populates="owner", cascade="all, delete-orphan")


class Veterinarian(Base):
    __tablename__ = "veterinarians"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=False)
    specialty = Column(String(150), nullable=False)
    license_number = Column(String(50), unique=True, nullable=False, index=True)

    user = relationship("User", back_populates="veterinarian")
    appointments = relationship("Appointment", back_populates="veterinarian")
    medical_records = relationship("MedicalRecord", back_populates="veterinarian")
    vaccinations = relationship("Vaccination", back_populates="veterinarian")
