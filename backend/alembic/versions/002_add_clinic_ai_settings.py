"""002_add_clinic_ai_settings

Revision ID: 002_clinic_ai
Revises: 001_initial
Create Date: 2026-10-06 17:45:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '002_clinic_ai'
down_revision: Union[str, None] = '001_initial'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'clinic_ai_settings',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('provider', sa.String(length=50), nullable=False, server_default='gemini'),
        sa.Column('api_key', sa.Text(), nullable=True),
        sa.Column('model_name', sa.String(length=100), nullable=False, server_default='gemini-1.5-flash'),
        sa.Column('custom_api_url', sa.String(length=255), nullable=True),
        sa.Column('is_enabled', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False)
    )
    op.create_index('ix_clinic_ai_settings_id', 'clinic_ai_settings', ['id'], unique=False)


def downgrade() -> None:
    op.drop_index('ix_clinic_ai_settings_id', table_name='clinic_ai_settings')
    op.drop_table('clinic_ai_settings')
