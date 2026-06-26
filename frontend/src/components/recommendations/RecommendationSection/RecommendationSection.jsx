import { Link } from "react-router-dom";
import ProductCard from "../../product/ProductCard/ProductCard.jsx";
import ProductCardSkeleton from "../../product/ProductCardSkeleton/ProductCardSkeleton.jsx";
import EmptyState from "../../common/EmptyState/EmptyState.jsx";
import styles from "./RecommendationSection.module.css";

function RecommendationSection({
  title,
  items = [],
  loading,
  viewAllLink,
  emptyDescription = "No recommendations available yet.",
  onWishlist,
}) {
  const normalized = items.map((item) =>
    item?.product ? item : { product: item, reason: null }
  );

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
      ) : normalized.length === 0 ? (
        <EmptyState icon="✨" title="Nothing here yet" description={emptyDescription} />
      ) : (
        <div className={styles.grid}>
          {normalized.map(({ product, reason }) => (
            <div key={product.id} className={styles.item}>
              {reason && <span className={styles.reason}>{reason}</span>}
              <ProductCard product={product} onWishlist={onWishlist} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecommendationSection;
