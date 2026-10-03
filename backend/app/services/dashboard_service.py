from datetime import date
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.user import User, UserRole, PetOwner, Veterinarian
from app.models.pet import Pet
from app.models.appointment import Appointment, AppointmentStatus
from app.models.medical_record import MedicalRecord
from app.models.vaccination import Vaccination
from app.schemas.dashboard import (
    DashboardResponse,
    AdminDashboardStats,
    VetDashboardStats,
    PetOwnerDashboardStats,
    VaccinationStatusCount,
)


def get_dashboard_stats(db: Session, current_user: User) -> DashboardResponse:
    # محاسبه آمار صفحه داشبورد بر اساس نقش کاربر
    today = date.today()

    # ۱. داشبورد مدیر سیستم
    if current_user.role == UserRole.ADMIN.value:
        total_users = db.query(User).count()
        total_veterinarians = db.query(Veterinarian).count()
        total_pet_owners = db.query(PetOwner).count()
        total_pets = db.query(Pet).count()
        total_appointments = db.query(Appointment).count()

        # دسته‌بندی نوبت‌ها بر اساس وضعیت
        status_counts = db.query(
            Appointment.status, func.count(Appointment.id)
        ).group_by(Appointment.status).all()
        appts_by_status = {s.value: 0 for s in AppointmentStatus}
        for st, count in status_counts:
            appts_by_status[st] = count

        recent_appts = db.query(Appointment).order_by(Appointment.id.desc()).limit(5).all()

        return DashboardResponse(
            role=UserRole.ADMIN.value,
            admin_stats=AdminDashboardStats(
                total_users=total_users,
                total_veterinarians=total_veterinarians,
                total_pet_owners=total_pet_owners,
                total_pets=total_pets,
                total_appointments=total_appointments,
                appointments_by_status=appts_by_status,
                recent_appointments=recent_appts
            )
        )

    # ۲. داشبورد دامپزشک
    elif current_user.role == UserRole.VETERINARIAN.value:
        vet = db.query(Veterinarian).filter(Veterinarian.user_id == current_user.id).first()
        if not vet:
            return DashboardResponse(role=UserRole.VETERINARIAN.value)

        today_appts = db.query(Appointment).filter(
            Appointment.veterinarian_id == vet.id,
            Appointment.appointment_date == today,
            Appointment.status != AppointmentStatus.CANCELLED.value
        ).order_by(Appointment.appointment_time.asc()).all()

        upcoming_appts = db.query(Appointment).filter(
            Appointment.veterinarian_id == vet.id,
            Appointment.appointment_date > today,
            Appointment.status.in_([AppointmentStatus.PENDING.value, AppointmentStatus.CONFIRMED.value])
        ).order_by(Appointment.appointment_date.asc(), Appointment.appointment_time.asc()).limit(10).all()

        recent_records = db.query(MedicalRecord).filter(
            MedicalRecord.veterinarian_id == vet.id
        ).order_by(MedicalRecord.visit_date.desc()).limit(5).all()

        treated_count = db.query(MedicalRecord.pet_id).filter(
            MedicalRecord.veterinarian_id == vet.id
        ).distinct().count()

        return DashboardResponse(
            role=UserRole.VETERINARIAN.value,
            vet_stats=VetDashboardStats(
                veterinarian_name=f"Dr. {vet.first_name} {vet.last_name}",
                total_treated_pets=treated_count,
                today_appointments=today_appts,
                upcoming_appointments=upcoming_appts,
                recent_medical_records=recent_records
            )
        )

    # ۳. داشبورد صاحب حیوان
    else:
        owner = db.query(PetOwner).filter(PetOwner.user_id == current_user.id).first()
        if not owner:
            return DashboardResponse(role=UserRole.PET_OWNER.value)

        my_pets = db.query(Pet).filter(Pet.owner_id == owner.id).all()
        pet_ids = [p.id for p in my_pets]

        my_upcoming = []
        latest_records = []
        vac_summary = VaccinationStatusCount()

        if pet_ids:
            my_upcoming = db.query(Appointment).filter(
                Appointment.pet_id.in_(pet_ids),
                Appointment.appointment_date >= today,
                Appointment.status.in_([AppointmentStatus.PENDING.value, AppointmentStatus.CONFIRMED.value])
            ).order_by(Appointment.appointment_date.asc(), Appointment.appointment_time.asc()).limit(10).all()

            latest_records = db.query(MedicalRecord).filter(
                MedicalRecord.pet_id.in_(pet_ids)
            ).order_by(MedicalRecord.visit_date.desc()).limit(5).all()

            all_vacs = db.query(Vaccination).filter(Vaccination.pet_id.in_(pet_ids)).all()
            for v in all_vacs:
                if not v.next_due_date:
                    vac_summary.completed += 1
                elif v.next_due_date < today:
                    vac_summary.overdue += 1
                else:
                    vac_summary.upcoming += 1

        return DashboardResponse(
            role=UserRole.PET_OWNER.value,
            owner_stats=PetOwnerDashboardStats(
                owner_name=f"{owner.first_name} {owner.last_name}",
                my_pets=my_pets,
                my_upcoming_appointments=my_upcoming,
                latest_medical_records=latest_records,
                vaccination_summary=vac_summary
            )
        )
