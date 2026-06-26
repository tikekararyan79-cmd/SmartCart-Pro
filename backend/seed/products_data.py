"""Catalog seed definitions — categories, brands, products."""

import re


def slugify(text):
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)
    return re.sub(r"[-\s]+", "-", text)


CATEGORIES = [
    {"name": "Electronics", "slug": "electronics", "description": "Latest gadgets and devices", "image_url": "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400"},
    {"name": "Mobiles", "slug": "mobiles", "description": "Smartphones from top brands", "image_url": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400"},
    {"name": "Laptops", "slug": "laptops", "description": "Work and gaming laptops", "image_url": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400"},
    {"name": "Audio", "slug": "audio", "description": "Headphones, earbuds & speakers", "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400"},
    {"name": "Fashion", "slug": "fashion", "description": "Trending apparel for all", "image_url": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400"},
    {"name": "Footwear", "slug": "footwear", "description": "Shoes for every occasion", "image_url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400"},
    {"name": "Home & Kitchen", "slug": "home-kitchen", "description": "Appliances and essentials", "image_url": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=400"},
    {"name": "Beauty", "slug": "beauty", "description": "Skincare and grooming", "image_url": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400"},
    {"name": "Sports", "slug": "sports", "description": "Fitness and outdoor gear", "image_url": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400"},
    {"name": "Smart Watches", "slug": "smart-watches", "description": "Wearables and fitness trackers", "image_url": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400"},
    {"name": "TVs", "slug": "tvs", "description": "Smart TVs and entertainment", "image_url": "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400"},
    {"name": "Accessories", "slug": "accessories", "description": "Cables, cases and more", "image_url": "https://images.unsplash.com/photo-1625842268584-8f329a716854?w=400"},
]

BRANDS = [
    {"name": "Apple", "slug": "apple", "logo_url": "https://images.unsplash.com/photo-1611186871348-b1ce696e52be?w=200"},
    {"name": "Samsung", "slug": "samsung", "logo_url": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=200"},
    {"name": "OnePlus", "slug": "oneplus", "logo_url": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200"},
    {"name": "Boat", "slug": "boat", "logo_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200"},
    {"name": "Noise", "slug": "noise", "logo_url": "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=200"},
    {"name": "Sony", "slug": "sony", "logo_url": "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=200"},
    {"name": "HP", "slug": "hp", "logo_url": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=200"},
    {"name": "Dell", "slug": "dell", "logo_url": "https://images.unsplash.com/photo-1588872657579-7efd1f1555ed?w=200"},
    {"name": "Lenovo", "slug": "lenovo", "logo_url": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=200"},
    {"name": "ASUS", "slug": "asus", "logo_url": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=200"},
    {"name": "LG", "slug": "lg", "logo_url": "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=200"},
    {"name": "Nike", "slug": "nike", "logo_url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200"},
    {"name": "Puma", "slug": "puma", "logo_url": "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=200"},
    {"name": "Adidas", "slug": "adidas", "logo_url": "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=200"},
    {"name": "US Polo", "slug": "us-polo", "logo_url": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=200"},
    {"name": "Levi's", "slug": "levis", "logo_url": "https://images.unsplash.com/photo-1542272604-787c3835535d?w=200"},
]

# Helper to build product entries
def _p(name, brand, category, price, original, stock, rating, reviews, images, **flags):
    return {
        "name": name,
        "slug": slugify(name),
        "brand_slug": brand,
        "category_slug": category,
        "price": price,
        "original_price": original,
        "stock": stock,
        "rating_avg": rating,
        "review_count": reviews,
        "short_description": f"Premium {name} — best value in India.",
        "description": f"{name} offers exceptional quality and performance. Trusted by millions of Indian shoppers on SmartCart Pro.",
        "specifications": {"Brand": brand.title(), "Category": category.replace("-", " ").title(), "Warranty": "1 Year"},
        "images": images,
        "delivery_days": 2 if price > 20000 else 3,
        **flags,
    }


IMG = {
    "phone": [
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600",
        "https://images.unsplash.com/photo-1598327275664-d0a271d0a7b8?w=600",
    ],
    "laptop": [
        "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600",
        "https://images.unsplash.com/photo-1588872657579-7efd1f1555ed?w=600",
    ],
    "audio": [
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
        "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=600",
    ],
    "fashion": [
        "https://images.unsplash.com/photo-1445205170230-053b83016050?w=600",
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
    ],
    "shoes": [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
        "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600",
    ],
    "tv": [
        "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600",
        "https://images.unsplash.com/photo-1461151304267-38535e780c79?w=600",
    ],
    "watch": [
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
        "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600",
    ],
    "home": [
        "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600",
        "https://images.unsplash.com/photo-1585659722983-3f344a1ea220?w=600",
    ],
    "accessory": [
        "https://images.unsplash.com/photo-1625842268584-8f329a716854?w=600",
        "https://images.unsplash.com/photo-1609091839311-d5365d692f26?w=600",
    ],
}

PRODUCTS = [
    _p("Apple iPhone 15 128GB", "apple", "mobiles", 69999, 79999, 45, 4.7, 2840, IMG["phone"], is_featured=True, is_trending=True, is_deal=True),
    _p("Apple iPhone 14 128GB", "apple", "mobiles", 54999, 69999, 60, 4.6, 1920, IMG["phone"], is_best_seller=True),
    _p("Samsung Galaxy S24 Ultra", "samsung", "mobiles", 109999, 129999, 30, 4.8, 1560, IMG["phone"], is_featured=True, is_trending=True),
    _p("Samsung Galaxy A55 5G", "samsung", "mobiles", 27999, 34999, 120, 4.4, 890, IMG["phone"], is_deal=True, is_best_seller=True),
    _p("OnePlus 12R 256GB", "oneplus", "mobiles", 38999, 42999, 85, 4.5, 1120, IMG["phone"], is_trending=True, is_new_arrival=True),
    _p("OnePlus Nord CE 4", "oneplus", "mobiles", 24999, 27999, 150, 4.3, 670, IMG["phone"], is_deal=True),
    _p("Samsung Galaxy M34 5G", "samsung", "mobiles", 15999, 18999, 200, 4.2, 2340, IMG["phone"], is_best_seller=True),
    _p("Apple MacBook Air M2", "apple", "laptops", 99999, 114999, 25, 4.8, 980, IMG["laptop"], is_featured=True),
    _p("HP Pavilion 15 Intel i5", "hp", "laptops", 52999, 62999, 40, 4.3, 560, IMG["laptop"], is_deal=True, is_best_seller=True),
    _p("Dell Inspiron 15 3530", "dell", "laptops", 48999, 57999, 55, 4.4, 720, IMG["laptop"], is_trending=True),
    _p("Lenovo IdeaPad Slim 3", "lenovo", "laptops", 41999, 49999, 70, 4.2, 430, IMG["laptop"], is_new_arrival=True),
    _p("ASUS VivoBook 15", "asus", "laptops", 44999, 52999, 65, 4.3, 510, IMG["laptop"]),
    _p("HP Victus Gaming Laptop", "hp", "laptops", 68999, 79999, 20, 4.6, 340, IMG["laptop"], is_featured=True, is_trending=True),
    _p("Sony WH-1000XM5 Headphones", "sony", "audio", 26999, 29999, 80, 4.8, 1890, IMG["audio"], is_featured=True, is_best_seller=True),
    _p("Boat Airdopes 141", "boat", "audio", 999, 2499, 500, 4.1, 12400, IMG["audio"], is_deal=True, is_best_seller=True, is_trending=True),
    _p("Boat Rockerz 450", "boat", "audio", 1499, 3999, 400, 4.0, 8900, IMG["audio"], is_deal=True),
    _p("Noise Buds VS104 Pro", "noise", "audio", 1299, 2999, 350, 4.2, 5600, IMG["audio"], is_deal=True, is_new_arrival=True),
    _p("Noise ColorFit Pro 5", "noise", "smart-watches", 3499, 5999, 200, 4.1, 3200, IMG["watch"], is_trending=True),
    _p("Apple Watch Series 9", "apple", "smart-watches", 41999, 45999, 35, 4.7, 890, IMG["watch"], is_featured=True),
    _p("Samsung Galaxy Watch 6", "samsung", "smart-watches", 24999, 29999, 50, 4.5, 670, IMG["watch"], is_new_arrival=True),
    _p("LG 55 inch 4K Smart TV", "lg", "tvs", 42999, 54999, 25, 4.6, 780, IMG["tv"], is_featured=True, is_deal=True),
    _p("Samsung 43 inch Crystal 4K TV", "samsung", "tvs", 28999, 35999, 40, 4.4, 1120, IMG["tv"], is_best_seller=True),
    _p("Nike Air Max 270", "nike", "footwear", 8995, 12995, 90, 4.5, 2340, IMG["shoes"], is_trending=True, is_featured=True),
    _p("Nike Revolution 6 Running Shoes", "nike", "footwear", 3495, 4995, 150, 4.3, 4560, IMG["shoes"], is_best_seller=True, is_deal=True),
    _p("Puma Softride Enzo 5", "puma", "footwear", 3999, 5999, 120, 4.2, 1890, IMG["shoes"], is_deal=True),
    _p("Adidas Ultraboost Light", "adidas", "footwear", 13999, 16999, 45, 4.6, 980, IMG["shoes"], is_featured=True),
    _p("Adidas Originals T-Shirt", "adidas", "fashion", 1499, 2499, 300, 4.1, 3400, IMG["fashion"], is_deal=True, is_best_seller=True),
    _p("Nike Dri-FIT Training T-Shirt", "nike", "fashion", 1895, 2795, 250, 4.3, 2100, IMG["fashion"], is_trending=True),
    _p("Puma Essentials Logo Tee", "puma", "fashion", 999, 1799, 400, 4.0, 5600, IMG["fashion"], is_deal=True),
    _p("US Polo Assn Classic Polo", "us-polo", "fashion", 1299, 2199, 350, 4.2, 4200, IMG["fashion"], is_best_seller=True),
    _p("Levi's 501 Original Jeans", "levis", "fashion", 3999, 5999, 180, 4.5, 8900, IMG["fashion"], is_featured=True, is_trending=True),
    _p("Levi's Trucker Jacket", "levis", "fashion", 5999, 7999, 75, 4.4, 1230, IMG["fashion"], is_new_arrival=True),
    _p("US Polo Assn Denim Shirt", "us-polo", "fashion", 1799, 2999, 200, 4.1, 980, IMG["fashion"]),
    _p("LG 260L Double Door Refrigerator", "lg", "home-kitchen", 24999, 29999, 30, 4.5, 670, IMG["home"], is_featured=True),
    _p("Samsung 28L Convection Microwave", "samsung", "home-kitchen", 12999, 15999, 55, 4.3, 1120, IMG["home"], is_deal=True, is_best_seller=True),
    _p("Apple AirPods Pro 2", "apple", "audio", 22999, 24999, 100, 4.7, 3450, IMG["audio"], is_featured=True, is_trending=True),
    _p("Apple MagSafe Charger", "apple", "accessories", 4499, 4999, 200, 4.4, 890, IMG["accessory"], is_new_arrival=True),
    _p("Samsung 25W Type-C Charger", "samsung", "accessories", 999, 1499, 500, 4.2, 6700, IMG["accessory"], is_deal=True, is_best_seller=True),
    _p("Boat Type-C Cable 2m", "boat", "accessories", 299, 699, 800, 3.9, 15600, IMG["accessory"], is_deal=True),
    _p("Sony PS5 DualSense Controller", "sony", "electronics", 5999, 6999, 60, 4.8, 2340, IMG["accessory"], is_trending=True),
    _p("ASUS ROG Strix G16 Gaming", "asus", "laptops", 124999, 139999, 15, 4.7, 340, IMG["laptop"], is_featured=True, is_trending=True),
    _p("Dell XPS 13 Plus", "dell", "laptops", 134999, 149999, 10, 4.6, 210, IMG["laptop"], is_featured=True),
    _p("OnePlus Buds 3", "oneplus", "audio", 4999, 5999, 180, 4.4, 1890, IMG["audio"], is_new_arrival=True, is_deal=True),
    _p("Noise IntelliBuds", "noise", "audio", 2499, 3999, 220, 4.1, 3400, IMG["audio"]),
    _p("Nike Sportswear Hoodie", "nike", "sports", 3495, 4995, 140, 4.4, 1560, IMG["fashion"], is_trending=True),
    _p("Puma Training Shorts", "puma", "sports", 1499, 2299, 280, 4.0, 2100, IMG["fashion"], is_deal=True),
    _p("Adidas Gym Bag", "adidas", "sports", 1999, 2999, 160, 4.2, 890, IMG["accessory"]),
    _p("Samsung Galaxy Buds FE", "samsung", "audio", 4999, 6999, 150, 4.3, 2340, IMG["audio"], is_deal=True),
    _p("LG Soundbar SN6Y", "lg", "audio", 18999, 22999, 35, 4.5, 560, IMG["audio"], is_featured=True),
]

REVIEW_TITLES = [
    "Excellent product!", "Great value for money", "Highly recommended",
    "Good quality", "Worth every rupee", "Fast delivery", "Perfect!",
    "Amazing experience", "Best purchase ever", "Solid build quality",
]

REVIEW_COMMENTS = [
    "Really happy with this purchase. Quality is top notch and delivery was fast.",
    "Best in class product at this price point. Would buy again.",
    "Works exactly as described. SmartCart Pro delivery was on time.",
    "Good product for Indian market. Battery life and performance are great.",
    "Impressed with the build quality. Packaging was secure and professional.",
]
