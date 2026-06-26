"""Configurable rule-based recommendation weights."""

RECOMMENDATION_PROVIDER = "rule_based"

WEIGHTS = {
    "same_category": 30,
    "same_brand": 20,
    "price_range": 15,
    "high_rating": 10,
    "trending": 5,
    "deal": 5,
    "best_seller": 5,
    "wishlist_signal": 25,
    "viewed_signal": 30,
    "order_signal": 20,
    "cart_signal": 15,
}

LIMITS = {
    "for_you": 12,
    "similar": 8,
    "bought_together": 4,
    "recently_viewed": 12,
    "recently_viewed_max_stored": 20,
    "search_history": 10,
    "popular_searches": 8,
    "trending_searches": 8,
    "no_results": 8,
    "candidate_pool": 200,
}

PRICE_RANGE_PERCENT = 20
SIMILAR_PRICE_RANGE_PERCENT = 25
HIGH_RATING_THRESHOLD = 4.0

REASON_LABELS = {
    "viewed": "Recommended because you viewed {name}",
    "wishlist": "Based on your wishlist",
    "category": "Because you browse {category}",
    "brand": "Similar brand",
    "cart": "Based on items in your cart",
    "order": "Because you ordered similar items",
    "trending": "Trending now",
    "best_seller": "Best seller",
    "deal": "Great deal for you",
    "rating": "Highly rated",
    "similar": "Similar to {name}",
    "bought_together": "Frequently bought together",
    "popular": "Popular with shoppers",
}
