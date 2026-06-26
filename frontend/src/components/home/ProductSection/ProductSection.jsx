import { Link } from "react-router-dom";
import ProductCard from "../../product/ProductCard/ProductCard.jsx";
import ProductCardSkeleton from "../../product/ProductCardSkeleton/ProductCardSkeleton.jsx";
import EmptyState from "../../common/EmptyState/EmptyState.jsx";
import styles from "./ProductSection.module.css";

function ProductSection({
  title,
  products,
  loading,
  viewAllLink,
  emptyDescription = "No products available in this section.",
  onWishlist,
}) {
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        {viewAllLink && (
          <Link to={viewAllLink} className={styles.viewAll}>
            View All →
          </Link>
        )}
      </div>

      {loading ? (
        <div className={styles.grid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState icon="📦" title="No products yet" description={emptyDescription} />
      ) : (
        <div className={styles.grid}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onWishlist={onWishlist} />
          ))}
        </div>
      )}
    </section>
  );
}

export default ProductSection;
