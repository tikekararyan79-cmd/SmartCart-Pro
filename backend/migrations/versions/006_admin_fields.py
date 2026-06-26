"""Migration: admin fields and stock adjustments."""

from alembic import op
import sqlalchemy as sa


revision = "006_admin_fields"
down_revision = "005_contact_inquiries"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "users",
        sa.Column("is_blocked", sa.Boolean(), nullable=False, server_default="0"),
    )
    op.add_column(
        "reviews",
        sa.Column("is_visible", sa.Boolean(), nullable=False, server_default="1"),
    )

    op.create_table(
        "stock_adjustments",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("product_id", sa.Integer(), nullable=False),
        sa.Column("previous_stock", sa.Integer(), nullable=False),
        sa.Column("new_stock", sa.Integer(), nullable=False),
        sa.Column("change_amount", sa.Integer(), nullable=False),
        sa.Column("reason", sa.String(length=255), nullable=True),
        sa.Column("admin_id", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["product_id"], ["products.id"]),
        sa.ForeignKeyConstraint(["admin_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_stock_adjustments_product_id"),
        "stock_adjustments",
        ["product_id"],
        unique=False,
    )


def downgrade():
    op.drop_index(op.f("ix_stock_adjustments_product_id"), table_name="stock_adjustments")
    op.drop_table("stock_adjustments")
    op.drop_column("reviews", "is_visible")
    op.drop_column("users", "is_blocked")
