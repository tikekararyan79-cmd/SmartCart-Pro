import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import orderApi from "../../api/orderApi.js";
import { useCart } from "../../hooks/useCart.js";
import { useToast } from "../../hooks/useToast.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from "../../utils/constants.js";
import OrderTracker from "../../components/order/OrderTracker/OrderTracker.jsx";
import InvoiceView from "../../components/order/InvoiceView/InvoiceView.jsx";
import ProductImage from "../../components/common/ProductImage/ProductImage.jsx";
import Button from "../../components/common/Button/Button.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import styles from "./OrderDetail.module.css";

function OrderDetail() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { fetchCart } = useCart();
  const [order, setOrder] = useState(null);
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const loadOrder = async () => {
    setLoading(true);
    try {
      const [orderRes, invoiceRes] = await Promise.all([
        orderApi.getById(orderId),
        orderApi.getInvoice(orderId),
      ]);
      setOrder(orderRes.data.data);
      setInvoice(invoiceRes.data.data);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = async () => {
    setActionLoading(true);
    try {
      await orderApi.cancel(orderId);
      showToast("Order cancelled.", "success");
      await loadOrder();
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to cancel order.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBuyAgain = async () => {
    setActionLoading(true);
    try {
      const response = await orderApi.buyAgain(orderId);
      await fetchCart();
      const errors = response.data.data.errors || [];
      if (errors.length) {
        showToast(errors[0], "info");
      } else {
        showToast("Items added to cart.", "success");
      }
      navigate("/cart");
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to buy again.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Loader fullPage message="Loading order..." />;

  if (!order) {
    return (
      <div className="container page-content">
        <EmptyState icon="📦" title="Order not found" actionLabel="View Orders" onAction={() => navigate("/orders")} />
      </div>
    );
  }

  const canCancel = ["placed", "confirmed"].includes(order.status);

  return (
    <div className={`container page-content ${styles.page}`}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{order.order_number}</h1>
          <p className={styles.meta}>
            Placed on {new Date(order.created_at).toLocaleString("en-IN")}
          </p>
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
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={handleBuyAgain} loading={actionLoading}>
            Buy Again
          </Button>
          {canCancel && (
            <Button variant="danger" onClick={handleCancel} loading={actionLoading}>
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          <section className={styles.section}>
            <h2>Items</h2>
            <ul className={styles.items}>
              {order.items.map((item) => (
                <li key={item.id} className={styles.item}>
                  <ProductImage src={item.product_image} alt={item.product_name} className={styles.image} />
                  <div>
                    <p className={styles.itemName}>{item.product_name}</p>
                    <p className={styles.itemMeta}>
                      Qty: {item.quantity} · {formatCurrency(item.price)} each
                    </p>
                  </div>
                  <span className={styles.lineTotal}>{formatCurrency(item.line_total)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.section}>
            <h2>Delivery Address</h2>
            {order.address && (
              <div className={styles.address}>
                <p>{order.address.full_name}</p>
                <p>
                  {order.address.address_line1}, {order.address.city}, {order.address.state} -{" "}
                  {order.address.pincode}
                </p>
                <p>{order.address.phone}</p>
              </div>
            )}
          </section>

          <InvoiceView invoice={invoice} orderId={orderId} />
        </div>

        <aside className={styles.sidebar}>
          <OrderTracker timeline={order.timeline} />
          <div className={styles.summary}>
            <div className={styles.row}><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
            <div className={styles.row}><span>Discount</span><span>{formatCurrency(order.discount)}</span></div>
            <div className={styles.row}><span>Delivery</span><span>{formatCurrency(order.delivery_charge)}</span></div>
            <div className={styles.row}><span>Tax</span><span>{formatCurrency(order.tax)}</span></div>
            <div className={`${styles.row} ${styles.total}`}>
              <span>Grand Total</span>
              <span>{formatCurrency(order.grand_total)}</span>
            </div>
            <p className={styles.payment}>
              Payment: {PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method}
            </p>
            <p className={styles.payment}>
              Status: {PAYMENT_STATUS_LABELS[order.payment_status] || order.payment_status}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default OrderDetail;
