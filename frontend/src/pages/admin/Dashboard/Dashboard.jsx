import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import adminApi from "../../../api/adminApi.js";
import AdminStatCard from "../../../components/admin/AdminStatCard/AdminStatCard.jsx";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import { useToast } from "../../../hooks/useToast.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import styles from "./Dashboard.module.css";

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—";

const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "—";

function StatusBadge({ status }) {
  const tone =
    status === "delivered"
      ? styles.badgeDelivered
      : status === "cancelled"
        ? styles.badgeCancelled
        : ["placed", "confirmed", "shipped", "out_for_delivery", "new", "in_progress"].includes(
              status
            )
          ? styles.badgePending
          : styles.badgeDefault;
  return <span className={`${styles.badge} ${tone}`}>{status?.replace(/_/g, " ")}</span>;
}

function Dashboard() {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await adminApi.getDashboard();
        setData(res.data.data);
      } catch {
        setError("Unable to load dashboard data.");
        showToast("Unable to load dashboard.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [showToast]);

  if (loading) return <Loader message="Loading dashboard..." />;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!data) return null;

  const { stats } = data;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Dashboard</h1>

      <div className={styles.statsGrid}>
        <AdminStatCard label="Revenue Today" value={formatCurrency(stats.revenue_today)} tone="success" />
        <AdminStatCard label="Revenue This Month" value={formatCurrency(stats.revenue_month)} />
        <AdminStatCard label="Orders Today" value={stats.orders_today} />
        <AdminStatCard label="Pending Orders" value={stats.pending_orders} tone="warning" />
        <AdminStatCard label="Delivered Orders" value={stats.delivered_orders} tone="success" />
        <AdminStatCard label="Cancelled Orders" value={stats.cancelled_orders} tone="danger" />
        <AdminStatCard label="Total Customers" value={stats.total_customers} />
        <AdminStatCard label="Low Stock" value={stats.low_stock_count} tone="warning" />
        <AdminStatCard label="Out of Stock" value={stats.out_of_stock_count} tone="danger" />
      </div>

      <div className={styles.twoCol}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Daily Sales (7 days)</h2>
          <AdminTable
            columns={[
              { key: "date", label: "Date", render: (r) => formatDate(r.date) },
              { key: "orders", label: "Orders" },
              { key: "revenue", label: "Revenue", render: (r) => formatCurrency(r.revenue) },
            ]}
            rows={data.daily_sales}
            emptyMessage="No sales data for this period."
          />
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Monthly Revenue</h2>
          <AdminTable
            columns={[
              { key: "month", label: "Month" },
              { key: "orders", label: "Orders" },
              { key: "revenue", label: "Revenue", render: (r) => formatCurrency(r.revenue) },
            ]}
            rows={data.monthly_revenue}
            emptyMessage="No monthly revenue data."
          />
        </section>
      </div>

      <div className={styles.twoCol}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Top Products</h2>
          <AdminTable
            columns={[
              { key: "name", label: "Product" },
              { key: "units_sold", label: "Units Sold" },
              { key: "revenue", label: "Revenue", render: (r) => formatCurrency(r.revenue) },
            ]}
            rows={data.top_products}
            emptyMessage="No product sales yet."
          />
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Top Categories</h2>
          <AdminTable
            columns={[
              { key: "name", label: "Category" },
              { key: "units_sold", label: "Units Sold" },
            ]}
            rows={data.top_categories}
            emptyMessage="No category sales yet."
          />
        </section>
      </div>

      <div className={styles.twoCol}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Low Stock</h2>
          <AdminTable
            columns={[
              {
                key: "name",
                label: "Product",
                render: (r) => (
                  <Link to={`/admin/products/${r.id}/edit`} className={styles.link}>
                    {r.name}
                  </Link>
                ),
              },
              { key: "stock", label: "Stock" },
              { key: "price", label: "Price", render: (r) => formatCurrency(r.price) },
            ]}
            rows={data.low_stock}
            emptyMessage="No low stock products."
          />
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Out of Stock</h2>
          <AdminTable
            columns={[
              {
                key: "name",
                label: "Product",
                render: (r) => (
                  <Link to={`/admin/products/${r.id}/edit`} className={styles.link}>
                    {r.name}
                  </Link>
                ),
              },
              { key: "stock", label: "Stock" },
              { key: "price", label: "Price", render: (r) => formatCurrency(r.price) },
            ]}
            rows={data.out_of_stock}
            emptyMessage="No out of stock products."
          />
        </section>
      </div>

      <div className={styles.twoCol}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Recent Orders</h2>
          <AdminTable
            columns={[
              {
                key: "order_number",
                label: "Order",
                render: (r) => (
                  <Link to={`/admin/orders/${r.id}`} className={styles.link}>
                    {r.order_number}
                  </Link>
                ),
              },
              { key: "customer_name", label: "Customer" },
              {
                key: "status",
                label: "Status",
                render: (r) => <StatusBadge status={r.status} />,
              },
              { key: "grand_total", label: "Total", render: (r) => formatCurrency(r.grand_total) },
              { key: "created_at", label: "Date", render: (r) => formatDateTime(r.created_at) },
            ]}
            rows={data.recent_orders}
            emptyMessage="No recent orders."
          />
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Recent Inquiries</h2>
          <AdminTable
            columns={[
              {
                key: "reference",
                label: "Ref",
                render: (r) => (
                  <Link to={`/admin/contact/${r.id}`} className={styles.link}>
                    {r.reference}
                  </Link>
                ),
              },
              { key: "name", label: "Name" },
              { key: "subject", label: "Subject" },
              {
                key: "status",
                label: "Status",
                render: (r) => <StatusBadge status={r.status} />,
              },
              { key: "created_at", label: "Date", render: (r) => formatDateTime(r.created_at) },
            ]}
            rows={data.recent_inquiries}
            emptyMessage="No recent inquiries."
          />
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
