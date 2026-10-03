from sqlalchemy import Column, Integer, String, Date, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.base import Base


class Vaccination(Base):
    __tablename__ = "vaccinations"

    id = Column(Integer, primary_key=True, index=True)
    pet_id = Column(Integer, ForeignKey("pets.id", ondelete="RESTRICT"), nullable=False, index=True)
    veterinarian_id = Column(Integer, ForeignKey("veterinarians.id", ondelete="RESTRICT"), nullable=False, index=True)
    vaccine_name = Column(String(150), nullable=False)
    vaccination_date = Column(Date, nullable=False)
    next_due_date = Column(Date, nullable=True)
    notes = Column(Text, nullable=True)

    # ارتباط با سایر مدل‌ها
    pet = relationship("Pet", back_populates="vaccinations")
    veterinarian = relationship("Veterinarian", back_populates="vaccinations")
