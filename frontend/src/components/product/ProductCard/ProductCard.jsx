import { memo } from "react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { calculateDiscount } from "../../../services/priceCalculator.js";
import ProductImage from "../../common/ProductImage/ProductImage.jsx";
import RatingStars from "../RatingStars/RatingStars.jsx";
import StockBadge from "../StockBadge/StockBadge.jsx";
import styles from "./ProductCard.module.css";

function ProductCard({ product, onWishlist, reason }) {
  if (!product) return null;

  const discount = product.discount_percent ?? calculateDiscount(product.price, product.original_price);
  const outOfStock = product.stock_status === "out_of_stock";

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onWishlist?.(product);
  };

  return (
    <Link to={`/products/${product.slug}`} className={styles.card}>
      {reason && <span className={styles.reasonBadge}>{reason}</span>}
      <div className={styles.imageWrapper}>
        {discount > 0 && <span className={styles.discountBadge}>{discount}% OFF</span>}
        {product.is_deal && <span className={styles.dealBadge}>Deal</span>}
        <button
          type="button"
          className={styles.wishlistBtn}
          onClick={handleWishlist}
          aria-label="Add to wishlist"
        >
          ♥
        </button>
        <ProductImage
          src={product.image_url}
          alt={product.name}
          className={styles.image}
          loading="lazy"
        />
      </div>
      <div className={styles.content}>
        <p className={styles.brand}>{product.brand?.name || "Brand"}</p>
        <h3 className={styles.name}>{product.name}</h3>
        <RatingStars rating={product.rating_avg} count={product.review_count} size="sm" />
        <div className={styles.pricing}>
          <span className={styles.price}>{formatCurrency(product.price)}</span>
          {product.original_price > product.price && (
            <span className={styles.originalPrice}>{formatCurrency(product.original_price)}</span>
          )}
        </div>
        <StockBadge status={product.stock_status || "in_stock"} stock={product.stock} />
        {outOfStock && <span className={styles.unavailable}>Currently unavailable</span>}
      </div>
    </Link>
  );
}

export default memo(ProductCard);
