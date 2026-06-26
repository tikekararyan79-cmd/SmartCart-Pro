"""Product and ProductImage models."""

from datetime import datetime, timezone

from app.extensions import db


class Product(db.Model):
    __tablename__ = "products"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False, index=True)
    slug = db.Column(db.String(280), unique=True, nullable=False, index=True)
    description = db.Column(db.Text, nullable=True)
    short_description = db.Column(db.String(500), nullable=True)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    original_price = db.Column(db.Numeric(10, 2), nullable=False)
    stock = db.Column(db.Integer, default=0, nullable=False)
    rating_avg = db.Column(db.Float, default=0.0, nullable=False)
    review_count = db.Column(db.Integer, default=0, nullable=False)
    specifications = db.Column(db.JSON, nullable=True)
    is_featured = db.Column(db.Boolean, default=False, nullable=False)
    is_trending = db.Column(db.Boolean, default=False, nullable=False)
    is_new_arrival = db.Column(db.Boolean, default=False, nullable=False)
    is_best_seller = db.Column(db.Boolean, default=False, nullable=False)
    is_deal = db.Column(db.Boolean, default=False, nullable=False)
    delivery_days = db.Column(db.Integer, default=3, nullable=False)
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    category_id = db.Column(db.Integer, db.ForeignKey("categories.id"), nullable=False)
    brand_id = db.Column(db.Integer, db.ForeignKey("brands.id"), nullable=False)
    created_at = db.Column(
        db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False
    )
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    category = db.relationship("Category", back_populates="products")
    brand = db.relationship("Brand", back_populates="products")
    images = db.relationship(
        "ProductImage",
        back_populates="product",
        lazy="joined",
        cascade="all, delete-orphan",
    )
    reviews = db.relationship("Review", back_populates="product", lazy="dynamic")

    @property
    def stock_status(self):
        if self.stock <= 0:
            return "out_of_stock"
        if self.stock <= 10:
            return "low_stock"
        return "in_stock"

    @property
    def discount_percent(self):
        if self.original_price and self.original_price > self.price:
            return round(
                float((self.original_price - self.price) / self.original_price * 100)
            )
        return 0

    def to_dict(self, include_details=False):
        primary_image = self.images[0].image_url if self.images else None
        data = {
            "id": self.id,
            "name": self.name,
            "slug": self.slug,
            "short_description": self.short_description,
            "price": float(self.price),
            "original_price": float(self.original_price),
            "discount_percent": self.discount_percent,
            "stock": self.stock,
            "stock_status": self.stock_status,
            "delivery_days": self.delivery_days,
            "delivery_info": f"FREE delivery in {self.delivery_days} days",
            "rating_avg": self.rating_avg,
            "review_count": self.review_count,
            "image_url": primary_image,
            "images": [img.to_dict() for img in self.images],
            "category": self.category.to_dict() if self.category else None,
            "brand": self.brand.to_dict() if self.brand else None,
            "is_featured": self.is_featured,
            "is_trending": self.is_trending,
            "is_new_arrival": self.is_new_arrival,
            "is_best_seller": self.is_best_seller,
            "is_deal": self.is_deal,
        }
        if include_details:
            data["description"] = self.description
            data["specifications"] = self.specifications or {}
            data["reviews"] = [r.to_dict() for r in self.reviews.limit(10).all()]
        return data


class ProductImage(db.Model):
    __tablename__ = "product_images"

    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey("products.id"), nullable=False)
    image_url = db.Column(db.String(500), nullable=False)
    is_primary = db.Column(db.Boolean, default=False, nullable=False)
    sort_order = db.Column(db.Integer, default=0, nullable=False)

    product = db.relationship("Product", back_populates="images")

    def to_dict(self):
        return {
            "id": self.id,
            "image_url": self.image_url,
            "is_primary": self.is_primary,
            "sort_order": self.sort_order,
        }
