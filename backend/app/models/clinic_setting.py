from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from sqlalchemy.sql import func
from app.database.base import Base


class ClinicAISetting(Base):
    """
    جدول تنظیمات متمرکز هوش مصنوعی کلینیک
    منحصراً توسط مدیر سیستم (Admin) قابل مشاهده و پیکربندی است
    """
    __tablename__ = "clinic_ai_settings"

    id = Column(Integer, primary_key=True, index=True)
    provider = Column(String(50), default="gemini", nullable=False)
    api_key = Column(Text, nullable=True)
    model_name = Column(String(100), default="gemini-1.5-flash", nullable=False)
    custom_api_url = Column(String(255), nullable=True)
    is_enabled = Column(Boolean, default=True, nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
