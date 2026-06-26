import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import adminApi from "../../../api/adminApi.js";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import Modal from "../../../components/common/Modal/Modal.jsx";
import { useToast } from "../../../hooks/useToast.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import styles from "./Inventory.module.css";

const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "—";

function Inventory() {
  const { showToast } = useToast();
  const [data, setData] = useState({ low_stock: [], out_of_stock: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [historyProduct, setHistoryProduct] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchInventory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getInventory();
      setData(res.data.data || { low_stock: [], out_of_stock: [] });
    } catch {
      setError("Unable to load inventory data.");
      showToast("Unable to load inventory.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [showToast]);

  const openHistory = async (product) => {
    setHistoryProduct(product);
    setHistoryLoading(true);
    try {
      const res = await adminApi.getStockHistory(product.id);
      setHistory(res.data.data || []);
    } catch {
      showToast("Unable to load stock history.", "error");
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const closeHistory = () => {
    setHistoryProduct(null);
    setHistory([]);
  };

  const productColumns = (stockClass) => [
    {
      key: "name",
      label: "Product",
      render: (r) => (
        <Link to={`/admin/products/${r.id}/edit`} className={styles.link}>
          {r.name}
        </Link>
      ),
    },
    {
      key: "stock",
      label: "Stock",
      render: (r) => <span className={stockClass}>{r.stock}</span>,
    },
    { key: "price", label: "Price", render: (r) => formatCurrency(r.price) },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className={styles.actions}>
          <button type="button" className={styles.historyBtn} onClick={() => openHistory(r)}>
            Stock History
          </button>
        </div>
      ),
    },
  ];

  if (loading) return <Loader message="Loading inventory..." />;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Inventory</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Low Stock ({data.low_stock?.length || 0})</h2>
        <AdminTable
          columns={productColumns(styles.badgeLow)}
          rows={data.low_stock}
          emptyMessage="No low stock products."
        />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Out of Stock ({data.out_of_stock?.length || 0})</h2>
        <AdminTable
          columns={productColumns(styles.badgeOut)}
          rows={data.out_of_stock}
          emptyMessage="No out of stock products."
        />
      </section>

      <Modal
        isOpen={Boolean(historyProduct)}
        onClose={closeHistory}
        title={historyProduct ? `Stock History — ${historyProduct.name}` : "Stock History"}
        size="lg"
      >
        {historyLoading ? (
          <Loader message="Loading history..." />
        ) : history.length > 0 ? (
          <AdminTable
            columns={[
              { key: "previous_stock", label: "Previous" },
              { key: "new_stock", label: "New" },
              { key: "change_amount", label: "Change" },
              { key: "reason", label: "Reason" },
              { key: "created_at", label: "Date", render: (r) => formatDateTime(r.created_at) },
            ]}
            rows={history}
            emptyMessage="No stock history."
          />
        ) : (
          <div className={styles.placeholder}>
            No stock adjustments recorded yet. Stock history will appear here when stock is updated.
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Inventory;
