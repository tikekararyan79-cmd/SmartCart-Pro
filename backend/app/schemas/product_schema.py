"""Product query validation."""

SORT_OPTIONS = {
    "newest": "newest",
    "price_asc": "price_asc",
    "price_desc": "price_desc",
    "rating": "rating",
    "discount": "discount",
    "relevance": "relevance",
}


def parse_product_filters(args):
    return {
        "q": (args.get("q") or "").strip(),
        "category": (args.get("category") or "").strip(),
        "brand": (args.get("brand") or "").strip(),
        "min_price": args.get("min_price", type=float),
        "max_price": args.get("max_price", type=float),
        "rating": args.get("rating", type=float),
        "sort": SORT_OPTIONS.get(args.get("sort", "newest"), "newest"),
        "page": max(1, args.get("page", 1, type=int) or 1),
        "per_page": min(max(1, args.get("per_page", 20, type=int) or 20), 100),
    }
