"""Migration: smart features tables."""

from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect


revision = "007_smart_features"
down_revision = "006_admin_fields"
branch_labels = None
depends_on = None


def upgrade():
    bind = op.get_bind()
    inspector = inspect(bind)
    tables = inspector.get_table_names()

    if "recently_viewed" not in tables:
        op.create_table(
            "recently_viewed",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("user_id", sa.Integer(), nullable=False),
            sa.Column("product_id", sa.Integer(), nullable=False),
            sa.Column("viewed_at", sa.DateTime(), nullable=False),
            sa.ForeignKeyConstraint(["product_id"], ["products.id"]),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
            sa.PrimaryKeyConstraint("id"),
            sa.UniqueConstraint("user_id", "product_id", name="uq_user_product_recent"),
        )

    if "search_history" not in tables:
        op.create_table(
            "search_history",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("user_id", sa.Integer(), nullable=False),
            sa.Column("query", sa.String(length=255), nullable=False),
            sa.Column("searched_at", sa.DateTime(), nullable=False),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            op.f("ix_search_history_user_id"), "search_history", ["user_id"], unique=False
        )

    if "popular_searches" not in tables:
        op.create_table(
            "popular_searches",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("query", sa.String(length=255), nullable=False),
            sa.Column("search_count", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("last_searched_at", sa.DateTime(), nullable=False),
            sa.PrimaryKeyConstraint("id"),
            sa.UniqueConstraint("query", name="uq_popular_search_query"),
        )

    if "assistant_logs" not in tables:
        op.create_table(
            "assistant_logs",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("user_id", sa.Integer(), nullable=True),
            sa.Column("message", sa.Text(), nullable=False),
            sa.Column("response", sa.Text(), nullable=False),
            sa.Column("created_at", sa.DateTime(), nullable=False),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
            sa.PrimaryKeyConstraint("id"),
        )


def downgrade():
    bind = op.get_bind()
    inspector = inspect(bind)
    tables = inspector.get_table_names()

    if "assistant_logs" in tables:
        op.drop_table("assistant_logs")
    if "popular_searches" in tables:
        op.drop_table("popular_searches")
    if "search_history" in tables:
        op.drop_index(op.f("ix_search_history_user_id"), table_name="search_history")
        op.drop_table("search_history")
    if "recently_viewed" in tables:
        op.drop_table("recently_viewed")
