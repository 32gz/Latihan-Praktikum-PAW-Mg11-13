"""tabel kategori dan item

Revision ID: 0001_awal
Revises: 
Create Date: 2026-12-09 01:16:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '0001_awal'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        'kategori',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('nama', sa.String(length=50), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('nama'),
    )
    op.create_table(
        'item',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('kode_alat', sa.String(length=12), nullable=False),
        sa.Column('judul', sa.Text(), nullable=False),
        sa.Column('kategori_id', sa.Integer(), nullable=False),
        sa.Column('jumlah', sa.Integer(), nullable=False),
        sa.Column('kondisi', sa.String(length=20), nullable=False),
        sa.CheckConstraint('char_length(trim(judul)) >= 3', name='item_judul_check'),
        sa.CheckConstraint('jumlah >= 0', name='item_jumlah_check'),
        sa.CheckConstraint(
            "kondisi IN ('Baik', 'Rusak Ringan', 'Rusak Berat')",
            name='item_kondisi_check',
        ),
        sa.ForeignKeyConstraint(['kategori_id'], ['kategori.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('kode_alat'),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table('item')
    op.drop_table('kategori')
