"""Search business logic."""

from sqlalchemy import or_

from app.models.brand import Brand
from app.models.category import Category
from app.models.product import Product
from app.services.product_service import _apply_filters, _apply_sort, paginate_products
from app.schemas.product_schema import parse_product_filters
from app.services.search_history_service import get_popular_searches, get_trending_searches


def _tokenize(query):
    return [token.strip().lower() for token in (query or "").split() if len(token.strip()) >= 2]


def _apply_typo_tokens(query, base_query):
    tokens = _tokenize(query)
    if not tokens:
        return base_query

    clauses = []
    for token in tokens:
        like = f"%{token}%"
        clauses.append(Product.name.ilike(like))
        clauses.append(Product.short_description.ilike(like))
        clauses.append(Product.description.ilike(like))
    return base_query.filter(or_(*clauses))


def search_products(args):
    filters = parse_product_filters(args)
    if not filters.get("sort") or filters["sort"] == "newest":
        filters["sort"] = "relevance" if filters.get("q") else "newest"

    query = _apply_filters(Product.query, filters)
    if filters.get("q"):
        query = _apply_typo_tokens(filters["q"], query)
    query = _apply_sort(query, filters["sort"])
    data, total = paginate_products(query, filters["page"], filters["per_page"])

    return data, {
        "query": filters.get("q", ""),
        "page": filters["page"],
        "per_page": filters["per_page"],
        "total": total,
        "total_pages": (total + filters["per_page"] - 1) // filters["per_page"]
        if total
        else 0,
    }


def search_suggestions(query, limit=8):
    term = (query or "").strip()
    if len(term) < 2:
        popular = get_popular_searches(limit)
        trending = get_trending_searches(limit)
        return {
            "query": term,
            "suggestions": [],
            "popular": popular,
            "trending": trending,
            "popular_searches": popular,
            "trending_searches": trending,
        }

    tokens = _tokenize(term)
    like_term = f"%{term}%"
    product_filters = [Product.name.ilike(like_term), Product.short_description.ilike(like_term)]
    for token in tokens:
        token_like = f"%{token}%"
        product_filters.append(Product.name.ilike(token_like))

    products = (
        Product.query.filter(
            Product.is_active.is_(True),
            or_(*product_filters),
        )
        .order_by(Product.rating_avg.desc())
        .limit(limit)
        .all()
    )

    categories = (
        Category.query.filter(
            Category.is_active.is_(True), Category.name.ilike(like_term)
        )
        .limit(3)
        .all()
    )

    brands = (
        Brand.query.filter(Brand.is_active.is_(True), Brand.name.ilike(like_term))
        .limit(3)
        .all()
    )

    suggestions = []
    for p in products:
        suggestions.append(
            {
                "type": "product",
                "label": p.name,
                "slug": p.slug,
                "url": f"/products/{p.slug}",
                "image_url": p.images[0].image_url if p.images else None,
            }
        )
    for c in categories:
        suggestions.append(
            {
                "type": "category",
                "label": c.name,
                "slug": c.slug,
                "url": f"/categories/{c.slug}",
            }
        )
    for b in brands:
        suggestions.append(
            {
                "type": "brand",
                "label": b.name,
                "slug": b.slug,
                "url": f"/search?brand={b.slug}",
            }
        )

    popular = get_popular_searches(limit)
    trending = get_trending_searches(limit)
    return {
        "query": term,
        "suggestions": suggestions[:limit],
        "popular": popular,
        "trending": trending,
        "popular_searches": popular,
        "trending_searches": trending,
    }
