"""Seed runner — categories, brands, products, images, reviews."""

import random
from datetime import datetime, timezone

from app import create_app
from app.extensions import db
from app.models.brand import Brand
from app.models.category import Category
from app.models.product import Product, ProductImage
from app.models.review import Review
from app.models.user import User
from seed.products_data import (
    BRANDS,
    CATEGORIES,
    PRODUCTS,
    REVIEW_COMMENTS,
    REVIEW_TITLES,
)


def get_or_create_seed_user():
    user = User.query.filter_by(email="reviews@smartcart.pro").first()
    if user:
        return user
    user = User(
        name="SmartCart Reviewer",
        email="reviews@smartcart.pro",
        phone="9999999999",
        role="customer",
    )
    user.set_password("SeedReview@123")
    db.session.add(user)
    db.session.flush()
    return user


def seed_catalog():
    if Product.query.count() > 0:
        print("Catalog already seeded. Skipping.")
        return

    category_map = {}
    for cat_data in CATEGORIES:
        cat = Category(
            name=cat_data["name"],
            slug=cat_data["slug"],
            description=cat_data["description"],
            image_url=cat_data["image_url"],
            is_active=True,
            created_at=datetime.now(timezone.utc),
        )
        db.session.add(cat)
        category_map[cat_data["slug"]] = cat
    db.session.flush()

    brand_map = {}
    for brand_data in BRANDS:
        brand = Brand(
            name=brand_data["name"],
            slug=brand_data["slug"],
            logo_url=brand_data["logo_url"],
            is_active=True,
            created_at=datetime.now(timezone.utc),
        )
        db.session.add(brand)
        brand_map[brand_data["slug"]] = brand
    db.session.flush()

    seed_user = get_or_create_seed_user()
    now = datetime.now(timezone.utc)

    for pdata in PRODUCTS:
        product = Product(
            name=pdata["name"],
            slug=pdata["slug"],
            description=pdata["description"],
            short_description=pdata["short_description"],
            price=pdata["price"],
            original_price=pdata["original_price"],
            stock=pdata["stock"],
            rating_avg=pdata["rating_avg"],
            review_count=pdata["review_count"],
            specifications=pdata["specifications"],
            is_featured=pdata.get("is_featured", False),
            is_trending=pdata.get("is_trending", False),
            is_new_arrival=pdata.get("is_new_arrival", False),
            is_best_seller=pdata.get("is_best_seller", False),
            is_deal=pdata.get("is_deal", False),
            delivery_days=pdata.get("delivery_days", 3),
            is_active=True,
            category_id=category_map[pdata["category_slug"]].id,
            brand_id=brand_map[pdata["brand_slug"]].id,
            created_at=now,
            updated_at=now,
        )
        db.session.add(product)
        db.session.flush()

        for idx, url in enumerate(pdata["images"]):
            db.session.add(
                ProductImage(
                    product_id=product.id,
                    image_url=url,
                    is_primary=idx == 0,
                    sort_order=idx,
                )
            )

        for _ in range(random.randint(2, 4)):
            db.session.add(
                Review(
                    user_id=seed_user.id,
                    product_id=product.id,
                    rating=random.randint(4, 5),
                    title=random.choice(REVIEW_TITLES),
                    comment=random.choice(REVIEW_COMMENTS),
                    created_at=now,
                )
            )

    db.session.commit()
    print(f"Seeded {len(CATEGORIES)} categories, {len(BRANDS)} brands, {len(PRODUCTS)} products.")
    seed_coupons()


def seed_coupons():
    from app.models.coupon import Coupon
    from seed.coupons_data import COUPONS

    if Coupon.query.count() > 0:
        print("Coupons already seeded. Skipping.")
        return

    for coupon_data in COUPONS:
        db.session.add(
            Coupon(
                code=coupon_data["code"],
                description=coupon_data["description"],
                discount_type=coupon_data["discount_type"],
                discount_value=coupon_data["discount_value"],
                min_order_amount=coupon_data["min_order_amount"],
                max_discount=coupon_data.get("max_discount"),
                usage_limit=coupon_data.get("usage_limit"),
                used_count=0,
                is_active=True,
            )
        )
    db.session.commit()
    print(f"Seeded {len(COUPONS)} coupons.")


if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        seed_catalog()
