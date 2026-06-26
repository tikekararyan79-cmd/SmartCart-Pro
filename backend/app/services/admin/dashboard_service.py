"""Admin dashboard analytics."""

from datetime import datetime, timedelta, timezone

from sqlalchemy import func

from app.extensions import db
from app.models.category import Category
from app.models.contact_inquiry import ContactInquiry
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.user import User


def _utc_now():
    return datetime.now(timezone.utc)


def _start_of_day(dt):
    return dt.replace(hour=0, minute=0, second=0, microsecond=0)


def _start_of_month(dt):
    return dt.replace(day=1, hour=0, minute=0, second=0, microsecond=0)


def _revenue_query():
    return db.session.query(func.coalesce(func.sum(Order.grand_total), 0)).filter(
        Order.status != "cancelled"
    )


def get_dashboard_stats():
    now = _utc_now()
    today_start = _start_of_day(now)
    month_start = _start_of_month(now)

    revenue_today = float(
        _revenue_query().filter(Order.created_at >= today_start).scalar() or 0
    )
    revenue_month = float(
        _revenue_query().filter(Order.created_at >= month_start).scalar() or 0
    )
    orders_today = Order.query.filter(Order.created_at >= today_start).count()
    pending_orders = Order.query.filter(
        Order.status.in_(["placed", "confirmed", "shipped", "out_for_delivery"])
    ).count()
    delivered_orders = Order.query.filter_by(status="delivered").count()
    cancelled_orders = Order.query.filter_by(status="cancelled").count()
    total_customers = User.query.filter_by(role="customer").count()
    total_products = Product.query.count()
    total_orders = Order.query.count()
    total_revenue = float(_revenue_query().scalar() or 0)
    low_stock_count = Product.query.filter(
        Product.stock > 0, Product.stock <= 10, Product.is_active.is_(True)
    ).count()
    out_of_stock_count = Product.query.filter(
        Product.stock <= 0, Product.is_active.is_(True)
    ).count()

    return {
        "revenue_today": revenue_today,
        "revenue_month": revenue_month,
        "revenue_total": total_revenue,
        "orders_today": orders_today,
        "pending_orders": pending_orders,
        "delivered_orders": delivered_orders,
        "cancelled_orders": cancelled_orders,
        "total_customers": total_customers,
        "total_products": total_products,
        "total_orders": total_orders,
        "low_stock_count": low_stock_count,
        "out_of_stock_count": out_of_stock_count,
    }


def get_daily_sales(days=7):
    now = _utc_now()
    start = _start_of_day(now - timedelta(days=days - 1))
    orders = (
        Order.query.filter(Order.created_at >= start, Order.status != "cancelled")
        .order_by(Order.created_at.asc())
        .all()
    )
    buckets = {}
    for order in orders:
        key = order.created_at.date().isoformat()
        if key not in buckets:
            buckets[key] = {"date": key, "orders": 0, "revenue": 0.0}
        buckets[key]["orders"] += 1
        buckets[key]["revenue"] += float(order.grand_total)
    return list(buckets.values())


def get_monthly_revenue(months=6):
    now = _utc_now()
    month_start = _start_of_month(now)
    start = month_start
    for _ in range(months - 1):
        if start.month == 1:
            start = start.replace(year=start.year - 1, month=12)
        else:
            start = start.replace(month=start.month - 1)

    orders = (
        Order.query.filter(Order.created_at >= start, Order.status != "cancelled")
        .order_by(Order.created_at.asc())
        .all()
    )
    buckets = {}
    for order in orders:
        key = order.created_at.strftime("%Y-%m")
        if key not in buckets:
            buckets[key] = {"month": key, "revenue": 0.0, "orders": 0}
        buckets[key]["revenue"] += float(order.grand_total)
        buckets[key]["orders"] += 1
    return list(buckets.values())


def get_top_selling_products(limit=5):
    rows = (
        db.session.query(
            Product.id,
            Product.name,
            func.coalesce(func.sum(OrderItem.quantity), 0).label("units_sold"),
            func.coalesce(func.sum(OrderItem.quantity * OrderItem.price), 0).label("revenue"),
        )
        .join(OrderItem, OrderItem.product_id == Product.id)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.status != "cancelled")
        .group_by(Product.id, Product.name)
        .order_by(func.sum(OrderItem.quantity).desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": row.id,
            "name": row.name,
            "units_sold": int(row.units_sold),
            "revenue": float(row.revenue),
        }
        for row in rows
    ]


def get_top_categories(limit=5):
    rows = (
        db.session.query(
            Category.id,
            Category.name,
            func.coalesce(func.sum(OrderItem.quantity), 0).label("units_sold"),
        )
        .join(Product, Product.category_id == Category.id)
        .join(OrderItem, OrderItem.product_id == Product.id)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.status != "cancelled")
        .group_by(Category.id, Category.name)
        .order_by(func.sum(OrderItem.quantity).desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": row.id,
            "name": row.name,
            "units_sold": int(row.units_sold),
        }
        for row in rows
    ]


def get_low_stock_products(limit=10):
    products = (
        Product.query.filter(
            Product.stock > 0, Product.stock <= 10, Product.is_active.is_(True)
        )
        .order_by(Product.stock.asc())
        .limit(limit)
        .all()
    )
    return [_product_inventory_dict(p) for p in products]


def get_out_of_stock_products(limit=10):
    products = (
        Product.query.filter(Product.stock <= 0, Product.is_active.is_(True))
        .order_by(Product.updated_at.desc())
        .limit(limit)
        .all()
    )
    return [_product_inventory_dict(p) for p in products]


def _product_inventory_dict(product):
    return {
        "id": product.id,
        "name": product.name,
        "slug": product.slug,
        "stock": product.stock,
        "stock_status": product.stock_status,
        "price": float(product.price),
        "is_active": product.is_active,
    }


def get_recent_orders(limit=10):
    orders = Order.query.order_by(Order.created_at.desc()).limit(limit).all()
    return [_order_summary(o) for o in orders]


def get_recent_inquiries(limit=10):
    inquiries = (
        ContactInquiry.query.order_by(ContactInquiry.created_at.desc()).limit(limit).all()
    )
    return [item.to_dict() for item in inquiries]


def _order_summary(order):
    user = User.query.get(order.user_id)
    return {
        "id": order.id,
        "order_number": order.order_number,
        "status": order.status,
        "payment_status": order.payment_status,
        "payment_method": order.payment_method,
        "grand_total": float(order.grand_total),
        "customer_name": user.name if user else "Unknown",
        "customer_email": user.email if user else None,
        "created_at": order.created_at.isoformat() if order.created_at else None,
    }


def get_full_dashboard():
    return {
        "stats": get_dashboard_stats(),
        "daily_sales": get_daily_sales(),
        "monthly_revenue": get_monthly_revenue(),
        "top_products": get_top_selling_products(),
        "top_categories": get_top_categories(),
        "low_stock": get_low_stock_products(),
        "out_of_stock": get_out_of_stock_products(),
        "recent_orders": get_recent_orders(),
        "recent_inquiries": get_recent_inquiries(),
    }
