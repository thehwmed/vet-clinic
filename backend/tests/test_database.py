from sqlalchemy import text
from app.database.database import SessionLocal, engine


def test_database_connection():
    """Verify that database connection is established and can execute queries."""
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1"))
        assert result.scalar() == 1


def test_database_tables_exist():
    """Verify that all core tables were created by Alembic."""
    from sqlalchemy import inspect
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    expected_tables = {
        "users",
        "pet_owners",
        "veterinarians",
        "pets",
        "appointments",
        "medical_records",
        "vaccinations",
        "prescriptions",
        "alembic_version",
    }
    assert expected_tables.issubset(set(tables))


def test_session_local():
    """Verify that SessionLocal works and closes cleanly."""
    db = SessionLocal()
    try:
        result = db.execute(text("SELECT current_database()"))
        current_db = result.scalar()
        assert current_db == "vet_clinic_db"
    finally:
        db.close()
