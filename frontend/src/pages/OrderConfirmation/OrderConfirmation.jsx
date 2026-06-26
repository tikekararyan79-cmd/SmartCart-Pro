import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import orderApi from "../../api/orderApi.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from "../../utils/constants.js";
import Button from "../../components/common/Button/Button.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import styles from "./OrderConfirmation.module.css";

function OrderConfirmation() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi
      .getById(orderId)
      .then((res) => setOrder(res.data.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <Loader fullPage message="Loading confirmation..." />;

  if (!order) {
    return (
      <div className="container page-content">
        <EmptyState
          icon="📦"
          title="Order not found"
          actionLabel="View Orders"
          onAction={() => navigate("/orders")}
        />
      </div>
    );
  }

  return (
    <div className={`container page-content ${styles.page}`}>
      <div className={styles.card}>
        <div className={styles.icon} aria-hidden="true">✓</div>
        <h1 className={styles.title}>Order Placed Successfully</h1>
        <p className={styles.subtitle}>
          Thank you for shopping with SmartCart Pro. Your order has been received.
        </p>

        <div className={styles.meta}>
          <p><strong>Order Number:</strong> {order.order_number}</p>
          <p><strong>Total:</strong> {formatCurrency(order.grand_total)}</p>
        </div>

        <div className={styles.badges}>
          <span className={`${styles.badge} ${styles.orderBadge}`}>
            {ORDER_STATUS_LABELS[order.status] || order.status}
          </span>
          <span className={`${styles.badge} ${styles.paymentBadge}`}>
            {PAYMENT_STATUS_LABELS[order.payment_status] || order.payment_status}
          </span>
          <span className={styles.badge}>
            {PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method}
          </span>
        </div>

        <div className={styles.actions}>
          <Link to={`/orders/${order.id}`}>
            <Button>View Order Details</Button>
          </Link>
          <Link to={`/orders/${order.id}/invoice`}>
            <Button variant="secondary">View Invoice</Button>
          </Link>
          <Link to="/products">
            <Button variant="ghost">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;
