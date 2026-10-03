from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User
from app.schemas.dashboard import DashboardResponse
from app.core.dependencies import require_any_authenticated
from app.services import dashboard_service

router = APIRouter(prefix="/dashboard", tags=["Dashboard & Statistics"])


@router.get("/stats", response_model=DashboardResponse)
def get_dashboard_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    # دریافت آمار داشبورد متناسب با نقش کاربر وارد شده (ادمین، دامپزشک یا صاحب پت)
    return dashboard_service.get_dashboard_stats(db, current_user=current_user)
