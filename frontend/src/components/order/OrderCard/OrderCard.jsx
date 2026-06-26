import { Link } from "react-router-dom";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from "../../../utils/constants.js";
import styles from "./OrderCard.module.css";

function OrderCard({ order }) {
  const statusLabel = ORDER_STATUS_LABELS[order.status] || order.status;
  const paymentStatusLabel =
    PAYMENT_STATUS_LABELS[order.payment_status] || order.payment_status;
  const paymentMethodLabel =
    PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method;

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
      <div className={styles.badges}>
        <span className={styles.paymentBadge}>{paymentStatusLabel}</span>
        <span className={styles.methodBadge}>{paymentMethodLabel}</span>
      </div>
      <div className={styles.footer}>
        <span>{order.items?.length || 0} item{(order.items?.length || 0) === 1 ? "" : "s"}</span>
        <span className={styles.total}>{formatCurrency(order.grand_total)}</span>
      </div>
    </Link>
  );
}

export default OrderCard;
