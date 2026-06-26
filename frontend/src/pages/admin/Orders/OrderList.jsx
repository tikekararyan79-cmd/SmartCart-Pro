import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import adminApi, { downloadBlob } from "../../../api/adminApi.js";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Button from "../../../components/common/Button/Button.jsx";
import Input from "../../../components/common/Input/Input.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import Pagination from "../../../components/common/Pagination/Pagination.jsx";
import { useToast } from "../../../hooks/useToast.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import styles from "./OrderList.module.css";

const ORDER_STATUSES = [
  "",
  "placed",
  "confirmed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const PAYMENT_STATUSES = ["", "pending", "paid", "failed", "refunded"];
const PAYMENT_METHODS = ["", "cod", "upi"];

const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "—";

function OrderList() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total_pages: 0 });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: "",
    payment_status: "",
    payment_method: "",
    search: "",
    date_from: "",
    date_to: "",
  });
  const [searchInput, setSearchInput] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page: meta.page, per_page: 20 };
      Object.entries(filters).forEach(([key, val]) => {
        if (val) params[key] = val;
      });
      const res = await adminApi.getOrders(params);
      setOrders(res.data.data || []);
      setMeta(res.data.meta || { page: 1, total_pages: 0 });
    } catch {
      setError("Unable to load orders.");
      showToast("Unable to load orders.", "error");
    } finally {
      setLoading(false);
    }
  }, [meta.page, filters, showToast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleSearch = (e) => {
    e.preventDefault();
    setMeta((m) => ({ ...m, page: 1 }));
    setFilters((f) => ({ ...f, search: searchInput.trim() }));
  };

  const updateFilter = (key, value) => {
    setMeta((m) => ({ ...m, page: 1 }));
    setFilters((f) => ({ ...f, [key]: value }));
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await adminApi.exportOrders();
      downloadBlob(res, "orders.csv");
      showToast("Orders exported.", "success");
    } catch {
      showToast("Export failed.", "error");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Orders</h1>
        <Button variant="secondary" loading={exporting} onClick={handleExport}>
          Export CSV
        </Button>
      </div>

      <form className={styles.toolbar} onSubmit={handleSearch}>
        <Input
          className={styles.searchInput}
          placeholder="Search order # or customer..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          className={styles.filterSelect}
          value={filters.status}
          onChange={(e) => updateFilter("status", e.target.value)}
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.filter(Boolean).map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
        <select
          className={styles.filterSelect}
          value={filters.payment_status}
          onChange={(e) => updateFilter("payment_status", e.target.value)}
        >
          <option value="">All Payment Status</option>
          {PAYMENT_STATUSES.filter(Boolean).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          className={styles.filterSelect}
          value={filters.payment_method}
          onChange={(e) => updateFilter("payment_method", e.target.value)}
        >
          <option value="">All Payment Methods</option>
          {PAYMENT_METHODS.filter(Boolean).map((m) => (
            <option key={m} value={m}>
              {m.toUpperCase()}
            </option>
          ))}
        </select>
        <input
          type="date"
          className={styles.dateInput}
          value={filters.date_from}
          onChange={(e) => updateFilter("date_from", e.target.value)}
          title="From date"
        />
        <input
          type="date"
          className={styles.dateInput}
          value={filters.date_to}
          onChange={(e) => updateFilter("date_to", e.target.value)}
          title="To date"
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {loading ? (
        <Loader message="Loading orders..." />
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : (
        <>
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
              { key: "customer", label: "Customer", render: (r) => r.customer?.name || "—" },
              {
                key: "status",
                label: "Status",
                render: (r) => (
                  <span className={styles.badge}>{r.status?.replace(/_/g, " ")}</span>
                ),
              },
              { key: "payment_status", label: "Payment", render: (r) => r.payment_status },
              {
                key: "payment_method",
                label: "Method",
                render: (r) => r.payment_method?.toUpperCase(),
              },
              { key: "grand_total", label: "Total", render: (r) => formatCurrency(r.grand_total) },
              { key: "created_at", label: "Date", render: (r) => formatDateTime(r.created_at) },
            ]}
            rows={orders}
            emptyMessage="No orders found."
          />
          <Pagination
            page={meta.page}
            totalPages={meta.total_pages}
            onPageChange={(page) => setMeta((m) => ({ ...m, page }))}
          />
        </>
      )}
    </div>
  );
}

export default OrderList;
