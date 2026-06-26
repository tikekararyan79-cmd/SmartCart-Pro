import Skeleton from "../../common/Skeleton/Skeleton.jsx";
import styles from "./ProductCardSkeleton.module.css";

function ProductCardSkeleton() {
  return (
    <div className={styles.card}>
      <Skeleton height="100%" className={styles.image} />
      <div className={styles.content}>
        <Skeleton height={12} width="40%" />
        <Skeleton height={16} width="90%" />
        <Skeleton height={14} width="60%" />
        <Skeleton height={20} width="50%" />
      </div>
    </div>
  );
}

export default ProductCardSkeleton;
