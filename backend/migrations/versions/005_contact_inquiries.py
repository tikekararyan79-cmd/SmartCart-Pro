"""Migration: contact inquiries table."""

from alembic import op
import sqlalchemy as sa


revision = "005_contact_inquiries"
down_revision = "004_payment_reviews"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "contact_inquiries",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("phone", sa.String(length=20), nullable=True),
        sa.Column("subject", sa.String(length=200), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("category", sa.String(length=50), nullable=False),
        sa.Column("status", sa.String(length=30), nullable=False, server_default="new"),
        sa.Column("user_id", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_contact_inquiries_category"), "contact_inquiries", ["category"], unique=False
    )
    op.create_index(
        op.f("ix_contact_inquiries_created_at"), "contact_inquiries", ["created_at"], unique=False
    )


def downgrade():
    op.drop_index(op.f("ix_contact_inquiries_created_at"), table_name="contact_inquiries")
    op.drop_index(op.f("ix_contact_inquiries_category"), table_name="contact_inquiries")
    op.drop_table("contact_inquiries")
