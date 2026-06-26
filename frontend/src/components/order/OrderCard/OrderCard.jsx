import { Link } from "react-router-dom";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { ORDER_STATUS_LABELS } from "../../../utils/constants.js";
import styles from "./OrderCard.module.css";

function OrderCard({ order }) {
  const statusLabel = ORDER_STATUS_LABELS[order.status] || order.status;

  return (
    <Link to={`/orders/${order.id}`} className={styles.card}>
      <div className={styles.header}>
        <div>
          <p className={styles.number}>{order.order_number}</p>
          <p className={styles.date}>
            {order.created_at
              ? new Date(order.created_at).toLocaleDateString("en-IN")
              : ""}
          </p>
        </div>
        <span className={`${styles.status} ${styles[order.status] || ""}`}>
          {statusLabel}
        </span>
      </div>
      <div className={styles.footer}>
        <span>{order.payment_method?.toUpperCase()}</span>
        <span className={styles.total}>{formatCurrency(order.grand_total)}</span>
      </div>
    </Link>
  );
}

export default OrderCard;
