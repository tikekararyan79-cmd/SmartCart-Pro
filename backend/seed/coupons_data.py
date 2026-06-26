"""Sample coupon seed data."""

COUPONS = [
    {
        "code": "SAVE10",
        "description": "10% off on orders above ₹299",
        "discount_type": "percent",
        "discount_value": 10,
        "min_order_amount": 299,
        "max_discount": 200,
        "usage_limit": 1000,
    },
    {
        "code": "FLAT50",
        "description": "Flat ₹50 off on orders above ₹499",
        "discount_type": "flat",
        "discount_value": 50,
        "min_order_amount": 499,
        "max_discount": None,
        "usage_limit": 500,
    },
]
