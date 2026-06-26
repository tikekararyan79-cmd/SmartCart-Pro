"""Migration: payment status on orders and review uniqueness."""

from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect


revision = "004_payment_reviews"
down_revision = "003_commerce"
branch_labels = None
depends_on = None


def upgrade():
    bind = op.get_bind()
    inspector = inspect(bind)
    order_columns = [column["name"] for column in inspector.get_columns("orders")]

    if "payment_status" not in order_columns:
        op.add_column(
            "orders",
            sa.Column(
                "payment_status",
                sa.String(length=30),
                nullable=False,
                server_default="pending",
            ),
        )

        op.execute(
            """
            UPDATE orders
            SET payment_status = CASE
                WHEN payment_method = 'cod' THEN 'cod_pending'
                WHEN payment_method = 'upi' THEN 'upi_pending'
                ELSE 'pending'
            END
            """
        )

    op.execute(
        """
        DELETE r1 FROM reviews r1
        INNER JOIN reviews r2
        ON r1.user_id = r2.user_id
        AND r1.product_id = r2.product_id
        AND r1.id > r2.id
        """
    )

    existing_constraints = {
        constraint["name"]
        for constraint in inspector.get_unique_constraints("reviews")
    }
    if "uq_user_product_review" not in existing_constraints:
        op.create_unique_constraint(
            "uq_user_product_review",
            "reviews",
            ["user_id", "product_id"],
        )


def downgrade():
    bind = op.get_bind()
    inspector = inspect(bind)
    existing_constraints = {
        constraint["name"]
        for constraint in inspector.get_unique_constraints("reviews")
    }
    if "uq_user_product_review" in existing_constraints:
        op.drop_constraint("uq_user_product_review", "reviews", type_="unique")

    order_columns = [column["name"] for column in inspector.get_columns("orders")]
    if "payment_status" in order_columns:
        op.drop_column("orders", "payment_status")
