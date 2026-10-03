"""001_initial_schema

Revision ID: 001_initial
Revises: 
Create Date: 2026-10-01 22:30:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '001_initial'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. users table
    op.create_table(
        'users',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('password_hash', sa.String(length=255), nullable=False),
        sa.Column('role', sa.String(length=50), nullable=False, server_default='pet_owner'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False)
    )
    op.create_index('ix_users_id', 'users', ['id'], unique=False)
    op.create_index('ix_users_email', 'users', ['email'], unique=True)

    # 2. pet_owners table
    op.create_table(
        'pet_owners',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('user_id', sa.Integer(), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('first_name', sa.String(length=100), nullable=False),
        sa.Column('last_name', sa.String(length=100), nullable=False),
        sa.Column('phone', sa.String(length=20), nullable=False),
        sa.Column('address', sa.Text(), nullable=True),
        sa.UniqueConstraint('user_id', name='uq_pet_owner_user_id')
    )
    op.create_index('ix_pet_owners_id', 'pet_owners', ['id'], unique=False)

    # 3. veterinarians table
    op.create_table(
        'veterinarians',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('user_id', sa.Integer(), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('first_name', sa.String(length=100), nullable=False),
        sa.Column('last_name', sa.String(length=100), nullable=False),
        sa.Column('phone', sa.String(length=20), nullable=False),
        sa.Column('specialty', sa.String(length=150), nullable=False),
        sa.Column('license_number', sa.String(length=50), nullable=False),
        sa.UniqueConstraint('user_id', name='uq_veterinarian_user_id')
    )
    op.create_index('ix_veterinarians_id', 'veterinarians', ['id'], unique=False)
    op.create_index('ix_veterinarians_license_number', 'veterinarians', ['license_number'], unique=True)

    # 4. pets table
    op.create_table(
        'pets',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('owner_id', sa.Integer(), sa.ForeignKey('pet_owners.id', ondelete='RESTRICT'), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('species', sa.String(length=50), nullable=False),
        sa.Column('breed', sa.String(length=100), nullable=True),
        sa.Column('gender', sa.String(length=20), nullable=False),
        sa.Column('birth_date', sa.Date(), nullable=True),
        sa.Column('weight', sa.Float(), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False)
    )
    op.create_index('ix_pets_id', 'pets', ['id'], unique=False)
    op.create_index('ix_pets_owner_id', 'pets', ['owner_id'], unique=False)

    # 5. appointments table
    op.create_table(
        'appointments',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('pet_id', sa.Integer(), sa.ForeignKey('pets.id', ondelete='CASCADE'), nullable=False),
        sa.Column('veterinarian_id', sa.Integer(), sa.ForeignKey('veterinarians.id', ondelete='RESTRICT'), nullable=False),
        sa.Column('appointment_date', sa.Date(), nullable=False),
        sa.Column('appointment_time', sa.Time(), nullable=False),
        sa.Column('reason', sa.Text(), nullable=False),
        sa.Column('status', sa.String(length=30), nullable=False, server_default='pending'),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.UniqueConstraint('veterinarian_id', 'appointment_date', 'appointment_time', name='uq_vet_appointment_slot')
    )
    op.create_index('ix_appointments_id', 'appointments', ['id'], unique=False)
    op.create_index('ix_appointments_pet_id', 'appointments', ['pet_id'], unique=False)
    op.create_index('ix_appointments_veterinarian_id', 'appointments', ['veterinarian_id'], unique=False)
    op.create_index('ix_appointments_appointment_date', 'appointments', ['appointment_date'], unique=False)

    # 6. medical_records table
    op.create_table(
        'medical_records',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('pet_id', sa.Integer(), sa.ForeignKey('pets.id', ondelete='RESTRICT'), nullable=False),
        sa.Column('veterinarian_id', sa.Integer(), sa.ForeignKey('veterinarians.id', ondelete='RESTRICT'), nullable=False),
        sa.Column('appointment_id', sa.Integer(), sa.ForeignKey('appointments.id', ondelete='SET NULL'), nullable=True),
        sa.Column('visit_date', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('symptoms', sa.Text(), nullable=False),
        sa.Column('diagnosis', sa.Text(), nullable=False),
        sa.Column('treatment', sa.Text(), nullable=False),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.UniqueConstraint('appointment_id', name='uq_medical_record_appointment_id')
    )
    op.create_index('ix_medical_records_id', 'medical_records', ['id'], unique=False)
    op.create_index('ix_medical_records_pet_id', 'medical_records', ['pet_id'], unique=False)
    op.create_index('ix_medical_records_veterinarian_id', 'medical_records', ['veterinarian_id'], unique=False)

    # 7. vaccinations table
    op.create_table(
        'vaccinations',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('pet_id', sa.Integer(), sa.ForeignKey('pets.id', ondelete='RESTRICT'), nullable=False),
        sa.Column('veterinarian_id', sa.Integer(), sa.ForeignKey('veterinarians.id', ondelete='RESTRICT'), nullable=False),
        sa.Column('vaccine_name', sa.String(length=150), nullable=False),
        sa.Column('vaccination_date', sa.Date(), nullable=False),
        sa.Column('next_due_date', sa.Date(), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True)
    )
    op.create_index('ix_vaccinations_id', 'vaccinations', ['id'], unique=False)
    op.create_index('ix_vaccinations_pet_id', 'vaccinations', ['pet_id'], unique=False)
    op.create_index('ix_vaccinations_veterinarian_id', 'vaccinations', ['veterinarian_id'], unique=False)

    # 8. prescriptions table
    op.create_table(
        'prescriptions',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('medical_record_id', sa.Integer(), sa.ForeignKey('medical_records.id', ondelete='CASCADE'), nullable=False),
        sa.Column('medicine_name', sa.String(length=150), nullable=False),
        sa.Column('dosage', sa.String(length=100), nullable=False),
        sa.Column('frequency', sa.String(length=100), nullable=False),
        sa.Column('duration', sa.String(length=100), nullable=False),
        sa.Column('instructions', sa.Text(), nullable=True)
    )
    op.create_index('ix_prescriptions_id', 'prescriptions', ['id'], unique=False)
    op.create_index('ix_prescriptions_medical_record_id', 'prescriptions', ['medical_record_id'], unique=False)


def downgrade() -> None:
    op.drop_table('prescriptions')
    op.drop_table('vaccinations')
    op.drop_table('medical_records')
    op.drop_table('appointments')
    op.drop_table('pets')
    op.drop_table('veterinarians')
    op.drop_table('pet_owners')
    op.drop_table('users')
