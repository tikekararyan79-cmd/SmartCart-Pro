"""Admin CSV export helpers."""

import csv
import io
from datetime import datetime

from app.models.contact_inquiry import ContactInquiry
from app.models.order import Order
from app.models.user import User


def _csv_response(rows, filename):
    output = io.StringIO()
    if not rows:
        writer = csv.writer(output)
        writer.writerow(["message"])
        writer.writerow(["No data"])
    else:
        writer = csv.DictWriter(output, fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)
    content = output.getvalue()
    output.close()
    return content, filename


def export_orders():
    orders = Order.query.order_by(Order.created_at.desc()).all()
    rows = []
    for order in orders:
        user = User.query.get(order.user_id)
        rows.append(
            {
                "order_number": order.order_number,
                "status": order.status,
                "payment_status": order.payment_status,
                "payment_method": order.payment_method,
                "customer_name": user.name if user else "",
                "customer_email": user.email if user else "",
                "grand_total": float(order.grand_total),
                "created_at": order.created_at.isoformat() if order.created_at else "",
            }
        )
    filename = f"orders_{datetime.utcnow().strftime('%Y%m%d')}.csv"
    return _csv_response(rows, filename)


def export_users():
    users = User.query.filter_by(role="customer").order_by(User.created_at.desc()).all()
    rows = [
        {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone or "",
            "is_blocked": user.is_blocked,
            "created_at": user.created_at.isoformat() if user.created_at else "",
        }
        for user in users
    ]
    filename = f"users_{datetime.utcnow().strftime('%Y%m%d')}.csv"
    return _csv_response(rows, filename)


def export_contact_inquiries():
    inquiries = ContactInquiry.query.order_by(ContactInquiry.created_at.desc()).all()
    rows = [
        {
            "reference": item.to_dict()["reference"],
            "name": item.name,
            "email": item.email,
            "phone": item.phone or "",
            "category": item.category,
            "subject": item.subject,
            "status": item.status,
            "created_at": item.created_at.isoformat() if item.created_at else "",
        }
        for item in inquiries
    ]
    filename = f"contact_inquiries_{datetime.utcnow().strftime('%Y%m%d')}.csv"
    return _csv_response(rows, filename)
