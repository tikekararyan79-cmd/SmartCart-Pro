"""Product catalog business logic."""

from sqlalchemy import asc, desc, func, or_

from app.extensions import db
from app.models.brand import Brand
from app.models.category import Category
from app.models.product import Product
from app.schemas.product_schema import parse_product_filters


class ProductServiceError(Exception):
    def __init__(self, message, status_code=404):
        self.message = message
        self.status_code = status_code
        super().__init__(message)


def _apply_filters(query, filters):
    query = query.filter(Product.is_active.is_(True))

    if filters.get("q"):
        term = f"%{filters['q']}%"
        query = query.filter(
            or_(
                Product.name.ilike(term),
                Product.short_description.ilike(term),
                Product.description.ilike(term),
            )
        )

    if filters.get("category"):
        query = query.join(Category, Product.category_id == Category.id).filter(
            Category.slug == filters["category"]
        )

    if filters.get("brand"):
        query = query.join(Brand, Product.brand_id == Brand.id).filter(
            Brand.slug == filters["brand"]
        )

    if filters.get("min_price") is not None:
        query = query.filter(Product.price >= filters["min_price"])

    if filters.get("max_price") is not None:
        query = query.filter(Product.price <= filters["max_price"])

    if filters.get("rating") is not None:
        query = query.filter(Product.rating_avg >= filters["rating"])

    return query


def _apply_sort(query, sort_key):
    if sort_key == "price_asc":
        return query.order_by(asc(Product.price))
    if sort_key == "price_desc":
        return query.order_by(desc(Product.price))
    if sort_key == "rating":
        return query.order_by(desc(Product.rating_avg), desc(Product.review_count))
    if sort_key == "discount":
        discount_expr = (
            (Product.original_price - Product.price) / Product.original_price
        )
        return query.order_by(desc(discount_expr))
    if sort_key == "relevance":
        return query.order_by(desc(Product.rating_avg))
    return query.order_by(desc(Product.created_at))


def paginate_products(query, page, per_page):
    total = query.count()
    items = query.offset((page - 1) * per_page).limit(per_page).all()
    return [p.to_dict() for p in items], total


def list_products(args):
    filters = parse_product_filters(args)
    query = _apply_filters(Product.query, filters)
    query = _apply_sort(query, filters["sort"])
    data, total = paginate_products(query, filters["page"], filters["per_page"])
    return data, {
        "page": filters["page"],
        "per_page": filters["per_page"],
        "total": total,
        "total_pages": (total + filters["per_page"] - 1) // filters["per_page"]
        if total
        else 0,
    }


def get_product_by_slug(slug):
    product = Product.query.filter_by(slug=slug, is_active=True).first()
    if not product:
        raise ProductServiceError("Product not found.", 404)
    return product.to_dict(include_details=True)


def get_section_products(flag_field, limit=12):
    query = Product.query.filter(
        Product.is_active.is_(True), getattr(Product, flag_field).is_(True)
    ).order_by(desc(Product.rating_avg))
    return [p.to_dict() for p in query.limit(limit).all()]


def get_featured_products(limit=12):
    return get_section_products("is_featured", limit)


def get_deals(limit=12):
    return get_section_products("is_deal", limit)


def get_trending_products(limit=12):
    return get_section_products("is_trending", limit)


def get_new_arrivals(limit=12):
    return get_section_products("is_new_arrival", limit)


def get_best_sellers(limit=12):
    return get_section_products("is_best_seller", limit)


def get_recommended_products(slug=None, limit=8):
    query = Product.query.filter(Product.is_active.is_(True))
    if slug:
        current = Product.query.filter_by(slug=slug).first()
        if current:
            query = query.filter(
                Product.category_id == current.category_id,
                Product.id != current.id,
            )
    products = query.order_by(desc(Product.rating_avg)).limit(limit).all()
    return [p.to_dict() for p in products]


def get_products_by_category_slug(slug, args):
    category = Category.query.filter_by(slug=slug, is_active=True).first()
    if not category:
        raise ProductServiceError("Category not found.", 404)

    filters = parse_product_filters(args)
    filters["category"] = slug
    query = _apply_filters(Product.query, filters)
    query = _apply_sort(query, filters["sort"])
    data, total = paginate_products(query, filters["page"], filters["per_page"])
    return category.to_dict(), data, {
        "page": filters["page"],
        "per_page": filters["per_page"],
        "total": total,
    }


def get_products_by_brand_slug(slug, args):
    brand = Brand.query.filter_by(slug=slug, is_active=True).first()
    if not brand:
        raise ProductServiceError("Brand not found.", 404)

    filters = parse_product_filters(args)
    filters["brand"] = slug
    query = _apply_filters(Product.query, filters)
    query = _apply_sort(query, filters["sort"])
    data, total = paginate_products(query, filters["page"], filters["per_page"])
    return brand.to_dict(), data, {
        "page": filters["page"],
        "per_page": filters["per_page"],
        "total": total,
    }


def list_categories():
    categories = Category.query.filter_by(is_active=True).order_by(Category.name).all()
    return [c.to_dict() for c in categories]


def get_category_by_slug(slug):
    category = Category.query.filter_by(slug=slug, is_active=True).first()
    if not category:
        raise ProductServiceError("Category not found.", 404)
    return category.to_dict()


def list_brands():
    brands = Brand.query.filter_by(is_active=True).order_by(Brand.name).all()
    return [b.to_dict() for b in brands]


def get_brand_by_slug(slug):
    brand = Brand.query.filter_by(slug=slug, is_active=True).first()
    if not brand:
        raise ProductServiceError("Brand not found.", 404)
    return brand.to_dict()
