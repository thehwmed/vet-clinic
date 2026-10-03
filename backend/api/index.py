import sys
import os

# اضافه کردن مسیر روت بک‌اند به sys.path جهت ایمپورت پکیج app
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app
