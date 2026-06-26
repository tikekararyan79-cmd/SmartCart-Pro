"""Order pricing calculations — mirrors frontend constants."""

DELIVERY_CHARGE = 40
FREE_DELIVERY_THRESHOLD = 499
TAX_RATE = 0.18


def calculate_order_totals(subtotal, discount=0):
    """Compute delivery, tax, and grand total from subtotal and coupon discount."""
    subtotal = float(subtotal or 0)
    discount = float(discount or 0)

    delivery_charge = (
        0 if subtotal >= FREE_DELIVERY_THRESHOLD or subtotal == 0 else DELIVERY_CHARGE
    )
    taxable_amount = max(0, subtotal - discount)
    tax = round(taxable_amount * TAX_RATE, 2)
    grand_total = round(taxable_amount + delivery_charge + tax, 2)

    return {
        "subtotal": round(subtotal, 2),
        "delivery_charge": delivery_charge,
        "tax": tax,
        "discount": round(discount, 2),
        "grand_total": grand_total,
        "item_count": 0,
    }


def calculate_subtotal_from_items(items):
    """Sum line totals from cart-like items with product.price and quantity."""
    total = 0.0
    count = 0
    for item in items:
        price = float(item.get("price") or item.get("product", {}).get("price") or 0)
        qty = int(item.get("quantity") or 0)
        total += price * qty
        count += qty
    return total, count
