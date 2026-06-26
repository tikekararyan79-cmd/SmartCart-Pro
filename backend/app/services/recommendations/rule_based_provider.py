"""Rule-based recommendation engine with human-readable reasons."""

from collections import defaultdict
from datetime import datetime, timedelta, timezone

from sqlalchemy import desc, func

from app.settings import recommendation_settings as settings
from app.extensions import db
from app.models.cart import CartItem
from app.models.category import Category
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.recently_viewed import RecentlyViewed
from app.models.wishlist import WishlistItem
from app.services.product_service import (
    get_best_sellers,
    get_deals,
    get_featured_products,
    get_new_arrivals,
    get_trending_products,
)
from app.services.recently_viewed_service import list_recently_viewed
from app.services.recommendations.base_provider import RecommendationProvider


class RuleBasedRecommendationProvider(RecommendationProvider):
    def _wrap(self, product, reason_key, **reason_kwargs):
        reason_template = settings.REASON_LABELS.get(reason_key, "Recommended for you")
        try:
            reason = reason_template.format(**reason_kwargs)
        except KeyError:
            reason = reason_template
        return {
            "product": product.to_dict(),
            "reason": reason,
            "reason_key": reason_key,
        }

    def _active_products_query(self):
        return Product.query.filter(Product.is_active.is_(True), Product.stock > 0)

    def _collect_signals(self, user_id):
        signals = {
            "viewed": [],
            "wishlist": [],
            "cart": [],
            "orders": [],
            "categories": defaultdict(int),
            "brands": defaultdict(int),
            "prices": [],
            "exclude_ids": set(),
        }
        if not user_id:
            return signals

        viewed = (
            RecentlyViewed.query.filter_by(user_id=user_id)
            .join(Product)
            .filter(Product.is_active.is_(True))
            .order_by(RecentlyViewed.viewed_at.desc())
            .limit(10)
            .all()
        )
        for row in viewed:
            if row.product:
                signals["viewed"].append(row.product)
                signals["exclude_ids"].add(row.product.id)
                signals["categories"][row.product.category_id] += 3
                signals["brands"][row.product.brand_id] += 2
                signals["prices"].append(float(row.product.price))

        wishlist = (
            WishlistItem.query.filter_by(user_id=user_id)
            .join(Product)
            .filter(Product.is_active.is_(True))
            .all()
        )
        for row in wishlist:
            if row.product:
                signals["wishlist"].append(row.product)
                signals["exclude_ids"].add(row.product.id)
                signals["categories"][row.product.category_id] += 2
                signals["brands"][row.product.brand_id] += 2

        cart = (
            CartItem.query.filter_by(user_id=user_id)
            .join(Product)
            .filter(Product.is_active.is_(True))
            .all()
        )
        for row in cart:
            if row.product:
                signals["cart"].append(row.product)
                signals["exclude_ids"].add(row.product.id)
                signals["categories"][row.product.category_id] += 1

        orders = (
            db.session.query(OrderItem)
            .join(Order)
            .join(Product)
            .filter(
                Order.user_id == user_id,
                Order.status != "cancelled",
                Product.is_active.is_(True),
            )
            .order_by(Order.created_at.desc())
            .limit(20)
            .all()
        )
        for item in orders:
            product = Product.query.get(item.product_id)
            if product:
                signals["orders"].append(product)
                signals["categories"][product.category_id] += 1

        return signals

    def _score_product(self, product, signals):
        weights = settings.WEIGHTS
        score = 0
        reason_key = "popular"
        reason_kwargs = {}

        if product.id in signals["exclude_ids"]:
            return None

        if product.category_id in signals["categories"]:
            score += weights["same_category"]
            top_cat = max(signals["categories"], key=signals["categories"].get)
            category = Category.query.get(top_cat)
            reason_key = "category"
            reason_kwargs["category"] = category.name if category else "this category"

        if product.brand_id in signals["brands"]:
            score += weights["same_brand"]
            reason_key = "brand"

        if signals["prices"]:
            avg_price = sum(signals["prices"]) / len(signals["prices"])
            low = avg_price * (1 - settings.PRICE_RANGE_PERCENT / 100)
            high = avg_price * (1 + settings.PRICE_RANGE_PERCENT / 100)
            if low <= float(product.price) <= high:
                score += weights["price_range"]

        if product.rating_avg >= settings.HIGH_RATING_THRESHOLD:
            score += weights["high_rating"]
            if score <= weights["high_rating"]:
                reason_key = "rating"

        if product.is_trending:
            score += weights["trending"]
            reason_key = "trending"
        if product.is_deal:
            score += weights["deal"]
            reason_key = "deal"
        if product.is_best_seller:
            score += weights["best_seller"]
            reason_key = "best_seller"

        viewed_names = [p.name for p in signals["viewed"][:1]]
        if viewed_names and product.category_id in {
            p.category_id for p in signals["viewed"]
        }:
            score += weights["viewed_signal"]
            reason_key = "viewed"
            reason_kwargs["name"] = viewed_names[0]

        if any(p.id == product.id for p in signals["wishlist"]) is False:
            if product.category_id in {p.category_id for p in signals["wishlist"]}:
                score += weights["wishlist_signal"]
                reason_key = "wishlist"

        if product.category_id in {p.category_id for p in signals["cart"]}:
            score += weights["cart_signal"]
            reason_key = "cart"

        if product.category_id in {p.category_id for p in signals["orders"]}:
            score += weights["order_signal"]
            reason_key = "order"

        if score <= 0:
            return None

        return score, reason_key, reason_kwargs

    def get_for_you(self, user_id=None, limit=None):
        limit = limit or settings.LIMITS["for_you"]
        if not user_id:
            items = []
            for product in get_trending_products(limit):
                items.append(
                    {
                        "product": product,
                        "reason": settings.REASON_LABELS["trending"],
                        "reason_key": "trending",
                    }
                )
            for product in get_best_sellers(limit):
                if len(items) >= limit:
                    break
                if not any(i["product"]["id"] == product["id"] for i in items):
                    items.append(
                        {
                            "product": product,
                            "reason": settings.REASON_LABELS["best_seller"],
                            "reason_key": "best_seller",
                        }
                    )
            return items[:limit]

        signals = self._collect_signals(user_id)
        candidates = (
            self._active_products_query()
            .order_by(desc(Product.rating_avg))
            .limit(settings.LIMITS["candidate_pool"])
            .all()
        )

        scored = []
        for product in candidates:
            result = self._score_product(product, signals)
            if not result:
                continue
            score, reason_key, reason_kwargs = result
            scored.append((score, product, reason_key, reason_kwargs))

        scored.sort(key=lambda row: (-row[0], -row[1].rating_avg))
        return [
            self._wrap(product, reason_key, **reason_kwargs)
            for _, product, reason_key, reason_kwargs in scored[:limit]
        ]

    def get_similar(self, slug, limit=None):
        limit = limit or settings.LIMITS["similar"]
        current = Product.query.filter_by(slug=slug, is_active=True).first()
        if not current:
            return []

        low = float(current.price) * (1 - settings.SIMILAR_PRICE_RANGE_PERCENT / 100)
        high = float(current.price) * (1 + settings.SIMILAR_PRICE_RANGE_PERCENT / 100)

        products = (
            self._active_products_query()
            .filter(
                Product.category_id == current.category_id,
                Product.id != current.id,
                Product.price >= low,
                Product.price <= high,
            )
            .order_by(desc(Product.rating_avg))
            .limit(limit)
            .all()
        )

        results = []
        for product in products:
            reason_key = "brand" if product.brand_id == current.brand_id else "similar"
            results.append(
                self._wrap(product, reason_key, name=current.name)
            )
        return results

    def get_bought_together(self, slug, limit=None):
        limit = limit or settings.LIMITS["bought_together"]
        current = Product.query.filter_by(slug=slug, is_active=True).first()
        if not current:
            return []

        co_rows = (
            db.session.query(
                OrderItem.product_id,
                func.count(OrderItem.id).label("cnt"),
            )
            .join(Order, Order.id == OrderItem.order_id)
            .filter(
                Order.status != "cancelled",
                Order.id.in_(
                    db.session.query(OrderItem.order_id).filter(
                        OrderItem.product_id == current.id
                    )
                ),
                OrderItem.product_id != current.id,
            )
            .group_by(OrderItem.product_id)
            .order_by(desc("cnt"))
            .limit(limit)
            .all()
        )

        if co_rows:
            products = []
            for product_id, _ in co_rows:
                product = Product.query.filter_by(
                    id=product_id, is_active=True
                ).first()
                if product and product.stock > 0:
                    products.append(
                        self._wrap(product, "bought_together", name=current.name)
                    )
            if products:
                return products[:limit]

        fallback = (
            self._active_products_query()
            .filter(
                Product.category_id == current.category_id,
                Product.id != current.id,
                Product.brand_id != current.brand_id,
            )
            .order_by(desc(Product.rating_avg))
            .limit(limit)
            .all()
        )
        return [
            self._wrap(product, "bought_together", name=current.name)
            for product in fallback
        ]

    def _get_buy_again(self, user_id, limit=8):
        if not user_id:
            return []
        rows = (
            db.session.query(OrderItem.product_id)
            .join(Order)
            .filter(Order.user_id == user_id, Order.status == "delivered")
            .order_by(Order.created_at.desc())
            .limit(20)
            .all()
        )
        seen = set()
        items = []
        for (product_id,) in rows:
            if product_id in seen:
                continue
            seen.add(product_id)
            product = Product.query.filter_by(id=product_id, is_active=True).first()
            if product and product.stock > 0:
                items.append(
                    self._wrap(product, "order", name=product.name)
                )
            if len(items) >= limit:
                break
        return items

    def _recommended_categories(self, user_id):
        if not user_id:
            return []
        signals = self._collect_signals(user_id)
        if not signals["categories"]:
            return []
        top_ids = sorted(
            signals["categories"], key=signals["categories"].get, reverse=True
        )[:3]
        categories = Category.query.filter(
            Category.id.in_(top_ids), Category.is_active.is_(True)
        ).all()
        return [category.to_dict() for category in categories]

    def get_home_bundle(self, user_id=None):
        recently_viewed = list_recently_viewed(user_id) if user_id else []
        return {
            "guest": user_id is None,
            "recommended_categories": self._recommended_categories(user_id),
            "for_you": self.get_for_you(user_id),
            "buy_again": self._get_buy_again(user_id),
            "recently_viewed": recently_viewed,
            "similar": [],
            "deals": [
                {"product": p, "reason": settings.REASON_LABELS["deal"], "reason_key": "deal"}
                for p in get_deals(12)
            ],
            "trending": [
                {
                    "product": p,
                    "reason": settings.REASON_LABELS["trending"],
                    "reason_key": "trending",
                }
                for p in get_trending_products(12)
            ],
            "best_sellers": [
                {
                    "product": p,
                    "reason": settings.REASON_LABELS["best_seller"],
                    "reason_key": "best_seller",
                }
                for p in get_best_sellers(12)
            ],
            "featured": [
                {"product": p, "reason": "Featured pick", "reason_key": "popular"}
                for p in get_featured_products(12)
            ],
            "new_arrivals": [
                {"product": p, "reason": "New arrival", "reason_key": "popular"}
                for p in get_new_arrivals(12)
            ],
        }

    def get_no_results(self, query, limit=None):
        limit = limit or settings.LIMITS["no_results"]
        term = f"%{(query or '').strip()}%"
        matched = (
            self._active_products_query()
            .filter(Product.name.ilike(term))
            .limit(limit)
            .all()
        )
        items = [
            self._wrap(product, "similar", name=query or "your search")
            for product in matched
        ]
        if items:
            return items

        fallback = []
        for product_dict in get_trending_products(limit):
            fallback.append(
                {
                    "product": product_dict,
                    "reason": settings.REASON_LABELS["trending"],
                    "reason_key": "trending",
                }
            )
        for product_dict in get_deals(limit):
            if len(fallback) >= limit:
                break
            if not any(i["product"]["id"] == product_dict["id"] for i in fallback):
                fallback.append(
                    {
                        "product": product_dict,
                        "reason": settings.REASON_LABELS["deal"],
                        "reason_key": "deal",
                    }
                )
        return fallback[:limit]
