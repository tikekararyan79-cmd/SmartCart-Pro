"""Rule-based SmartCart Assistant."""

from app.extensions import db
from app.models.assistant_log import AssistantLog
from app.models.product import Product
from app.services.commerce_errors import CommerceServiceError


WELCOME_MESSAGE = (
    "Hi! I'm SmartCart Assistant. I can help with products, orders, delivery, "
    "coupons, returns, and support. How can I help you today?"
)

QUICK_REPLIES = [
    {"id": "product_search", "label": "Search products"},
    {"id": "order_help", "label": "Order help"},
    {"id": "delivery_help", "label": "Delivery help"},
    {"id": "coupon_help", "label": "Coupon help"},
    {"id": "return_help", "label": "Return help"},
    {"id": "contact_support", "label": "Contact support"},
]

INTENT_PROMPTS = {
    "product_search": "What product are you looking for?",
    "order_help": "Where is my order?",
    "delivery_help": "How long does delivery take?",
    "coupon_help": "How do I apply a coupon?",
    "return_help": "How do I return an item?",
    "contact_support": "I need to contact support",
}


def get_quick_replies():
    return QUICK_REPLIES


def get_welcome_message():
    return WELCOME_MESSAGE


def _log_message(user_id, message, response):
    db.session.add(
        AssistantLog(user_id=user_id, message=message, response=response)
    )
    db.session.commit()


def _product_search(message):
    from sqlalchemy import or_

    term = (message or "").strip()
    like = f"%{term}%"
    products = (
        Product.query.filter(
            Product.is_active.is_(True),
            or_(Product.name.ilike(like), Product.short_description.ilike(like)),
        )
        .order_by(Product.rating_avg.desc())
        .limit(5)
        .all()
    )
    data = [product.to_dict() for product in products]
    if not data:
        return (
            "product_search",
            "I couldn't find matching products. Try searching from the navbar or "
            "browse categories on the home page.",
            [],
            None,
        )
    names = ", ".join(item["name"] for item in data[:3])
    reply = (
        f"I found these products for you: {names}. "
        f"Open Search to see more results."
    )
    return "product_search", reply, data[:5], None


def _match_rules(message):
    text = (message or "").strip().lower()
    if not text:
        raise CommerceServiceError("Please enter a message.", 400)
    if len(text) > 500:
        raise CommerceServiceError("Message is too long.", 400)

    if text in INTENT_PROMPTS:
        text = INTENT_PROMPTS[text].lower()

    if any(word in text for word in ["order", "track", "cancel", "buy again"]):
        return (
            "order_help",
            "For orders, open My Orders from your account menu. You can track status, "
            "cancel eligible orders, and use Buy Again on delivered orders.",
            [],
            {"path": "/orders", "label": "Go to My Orders"},
        )

    if any(word in text for word in ["delivery", "shipping", "ship", "deliver"]):
        return (
            "delivery_help",
            "Standard delivery usually takes 3–7 business days. Orders above ₹499 qualify "
            "for free delivery. See our Shipping Policy under Help Center for details.",
            [],
            {"path": "/help/shipping", "label": "Shipping help"},
        )

    if any(word in text for word in ["coupon", "discount", "promo", "save10", "flat50"]):
        return (
            "coupon_help",
            "Apply coupon codes on the cart or checkout page. Try SAVE10 or FLAT50 if "
            "eligible. Coupons must meet the minimum order value shown at checkout.",
            [],
            {"path": "/cart", "label": "Go to cart"},
        )

    if any(word in text for word in ["return", "refund", "exchange"]):
        return (
            "return_help",
            "Eligible items can be returned within 7 days of delivery. Visit our Return "
            "& Refund Policy or contact support to start a return.",
            [],
            {"path": "/policies/returns", "label": "Return policy"},
        )

    if any(word in text for word in ["contact", "support", "help", "email"]):
        return (
            "contact_support",
            "You can reach our support team via the Contact Us page. We typically respond "
            "within 24–48 business hours.",
            [],
            {"path": "/contact", "label": "Contact support"},
        )

    if any(word in text for word in ["payment", "cod", "upi", "pay"]):
        return (
            "payment_help",
            "We support Cash on Delivery and UPI (placeholder). Choose your payment method "
            "at checkout. See Payment Help in the Help Center for more.",
            [],
            {"path": "/help/payments", "label": "Payment help"},
        )

    if any(word in text for word in ["find", "search", "looking for", "show me"]):
        query = text
        for prefix in ("find ", "search ", "looking for ", "show me "):
            if text.startswith(prefix):
                query = text[len(prefix) :].strip()
                break
        if len(query) >= 2:
            return _product_search(query)

    product = (
        Product.query.filter(Product.is_active.is_(True), Product.name.ilike(f"%{text}%"))
        .limit(1)
        .first()
    )
    if product:
        product_dict = product.to_dict()
        return (
            "product_search",
            f"I found {product.name}. You can view it now or search for more options.",
            [product_dict],
            {"path": f"/products/{product.slug}", "label": "View product"},
        )

    if len(text) >= 2:
        return _product_search(text)

    return (
        "general",
        "I'm not sure about that yet. Try asking about orders, delivery, coupons, returns, "
        "or contact support. You can also browse the Help Center and FAQ.",
        [],
        {"path": "/help", "label": "Help Center"},
    )


def handle_message(message, user_id=None):
    intent, reply, products, action = _match_rules(message)
    _log_message(user_id, message, reply)
    return {
        "reply": reply,
        "message": reply,
        "intent": intent,
        "products": products,
        "action": action,
        "provider": "rule_based",
    }
