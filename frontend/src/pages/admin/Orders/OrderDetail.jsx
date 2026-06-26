import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import adminApi from "../../../api/adminApi.js";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Button from "../../../components/common/Button/Button.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import { useToast } from "../../../hooks/useToast.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import styles from "./OrderDetail.module.css";

const STATUSES = [
  "placed",
  "confirmed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "—";

function OrderDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchOrder = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getOrder(id);
      const data = res.data.data;
      setOrder(data);
      setStatus(data.status);
    } catch {
      setError("Order not found.");
      showToast("Unable to load order.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id, showToast]);

  const handleStatusUpdate = async () => {
    if (!status || status === order.status) return;
    setUpdating(true);
    try {
      const res = await adminApi.updateOrderStatus(id, status);
      setOrder(res.data.data);
      showToast("Order status updated.", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to update status.", "error");
      setStatus(order.status);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <Loader message="Loading order..." />;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!order) return null;

  const addr = order.address;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Link to="/admin/orders" className={styles.backLink}>
            ← Back to Orders
          </Link>
          <h1 className={styles.title}>Order {order.order_number}</h1>
        </div>
        <div className={styles.statusRow}>
          <select
            className={styles.statusSelect}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <Button
            size="sm"
            loading={updating}
            disabled={status === order.status}
            onClick={handleStatusUpdate}
          >
            Update Status
          </Button>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Order Info</h2>
        <div className={styles.grid}>
          <div className={styles.field}>
            <label>Status</label>
            <p>
              <span className={styles.badge}>{order.status?.replace(/_/g, " ")}</span>
            </p>
          </div>
          <div className={styles.field}>
            <label>Payment Status</label>
            <p>{order.payment_status}</p>
          </div>
          <div className={styles.field}>
            <label>Payment Method</label>
            <p>{order.payment_method?.toUpperCase()}</p>
          </div>
          <div className={styles.field}>
            <label>Placed On</label>
            <p>{formatDateTime(order.created_at)}</p>
          </div>
          <div className={styles.field}>
            <label>Customer</label>
            <p>{order.customer?.name}</p>
          </div>
          <div className={styles.field}>
            <label>Email</label>
            <p>{order.customer?.email}</p>
          </div>
        </div>
      </div>

      {addr && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Delivery Address</h2>
          <div className={styles.address}>
            <p>{addr.full_name}</p>
            <p>{addr.address_line1}</p>
            {addr.address_line2 && <p>{addr.address_line2}</p>}
            <p>
              {addr.city}, {addr.state} — {addr.pincode}
            </p>
            <p>{addr.phone}</p>
          </div>
        </div>
      )}

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Items</h2>
        <AdminTable
          columns={[
            { key: "product_name", label: "Product" },
            { key: "quantity", label: "Qty" },
            { key: "price", label: "Price", render: (r) => formatCurrency(r.price) },
            {
              key: "total",
              label: "Total",
              render: (r) => formatCurrency(r.price * r.quantity),
            },
          ]}
          rows={order.items || []}
          emptyMessage="No items."
        />
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Summary</h2>
        <div className={styles.totalRow}>
          <span>Subtotal</span>
          <span>{formatCurrency(order.subtotal)}</span>
        </div>
        <div className={styles.totalRow}>
          <span>Tax</span>
          <span>{formatCurrency(order.tax)}</span>
        </div>
        <div className={styles.totalRow}>
          <span>Delivery</span>
          <span>{formatCurrency(order.delivery_charge)}</span>
        </div>
        {order.discount > 0 && (
          <div className={styles.totalRow}>
            <span>Discount</span>
            <span>-{formatCurrency(order.discount)}</span>
          </div>
        )}
        <div className={`${styles.totalRow} ${styles.grandTotal}`}>
          <span>Grand Total</span>
          <span>{formatCurrency(order.grand_total)}</span>
        </div>
      </div>
    </div>
  );
}

export default OrderDetail;
