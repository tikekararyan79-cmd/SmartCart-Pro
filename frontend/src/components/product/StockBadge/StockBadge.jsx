import styles from "./StockBadge.module.css";

const LABELS = {
  in_stock: "In Stock",
  low_stock: "Only a few left",
  out_of_stock: "Out of Stock",
};

function StockBadge({ status, stock }) {
  const label =
    status === "low_stock" && stock ? `Only ${stock} left` : LABELS[status] || LABELS.in_stock;

  return (
    <span className={`${styles.badge} ${styles[status] || styles.inStock}`}>{label}</span>
  );
}

export default StockBadge;
