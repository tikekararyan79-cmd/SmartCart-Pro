import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import orderApi from "../../api/orderApi.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from "../../utils/constants.js";
import Loader from "../../components/common/Loader/Loader.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import Button from "../../components/common/Button/Button.jsx";
import { useToast } from "../../hooks/useToast.js";
import styles from "./Invoice.module.css";

function Invoice() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi
      .getInvoice(orderId)
      .then((res) => setInvoice(res.data.data))
      .catch(() => {
        setInvoice(null);
        showToast("Unable to load invoice.", "error");
      })
      .finally(() => setLoading(false));
  }, [orderId, showToast]);

  if (loading) return <Loader fullPage message="Loading invoice..." />;

  if (!invoice?.available) {
    return (
      <div className="container page-content">
        <EmptyState
          icon="🧾"
          title="Invoice unavailable"
          actionLabel="Back to Orders"
          onAction={() => navigate("/orders")}
        />
      </div>
    );
  }

  const address = invoice.billing_address;

  return (
    <div className={`container page-content ${styles.page}`}>
      <div className={styles.toolbar}>
        <Link to={`/orders/${orderId}`}>← Back to Order</Link>
        <Button variant="secondary" onClick={() => window.print()}>
          Print Invoice
        </Button>
      </div>

      <article className={styles.invoice}>
        <header className={styles.header}>
          <div>
            <h1>Tax Invoice</h1>
            <p>{invoice.seller?.name}</p>
            <p className={styles.note}>{invoice.seller?.note}</p>
          </div>
          <div className={styles.meta}>
            <p><strong>Invoice #</strong> {invoice.invoice_number}</p>
            <p><strong>Date</strong> {new Date(invoice.created_at).toLocaleString("en-IN")}</p>
            <p><strong>Status</strong> {ORDER_STATUS_LABELS[invoice.order_status] || invoice.order_status}</p>
            <p><strong>Payment</strong> {PAYMENT_STATUS_LABELS[invoice.payment_status] || invoice.payment_status}</p>
            <p><strong>Method</strong> {PAYMENT_METHOD_LABELS[invoice.payment_method] || invoice.payment_method}</p>
          </div>
        </header>

        {address && (
          <section className={styles.section}>
            <h2>Billing Address</h2>
            <p>{address.full_name}</p>
            <p>{address.address_line1}{address.address_line2 ? `, ${address.address_line2}` : ""}</p>
            <p>{address.city}, {address.state} - {address.pincode}</p>
            <p>{address.phone}</p>
          </section>
        )}

        <section className={styles.section}>
          <h2>Items</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={`${item.product_name}-${item.quantity}`}>
                  <td>{item.product_name}</td>
                  <td>{item.quantity}</td>
                  <td>{formatCurrency(item.unit_price)}</td>
                  <td>{formatCurrency(item.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className={styles.summary}>
          <div className={styles.row}><span>Subtotal</span><span>{formatCurrency(invoice.summary.subtotal)}</span></div>
          <div className={styles.row}><span>Discount</span><span>{formatCurrency(invoice.summary.discount)}</span></div>
          <div className={styles.row}><span>Delivery</span><span>{formatCurrency(invoice.summary.delivery_charge)}</span></div>
          <div className={styles.row}><span>Tax</span><span>{formatCurrency(invoice.summary.tax)}</span></div>
          <div className={`${styles.row} ${styles.total}`}>
            <span>Grand Total</span>
            <span>{formatCurrency(invoice.summary.grand_total)}</span>
          </div>
        </section>
      </article>
    </div>
  );
}

export default Invoice;
