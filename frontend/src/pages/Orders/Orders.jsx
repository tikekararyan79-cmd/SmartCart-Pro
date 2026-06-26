import { useEffect, useState } from "react";
import orderApi from "../../api/orderApi.js";
import OrderCard from "../../components/order/OrderCard/OrderCard.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import { useToast } from "../../hooks/useToast.js";
import styles from "./Orders.module.css";

const TABS = [
  { id: "all", label: "All Orders" },
  { id: "current", label: "Current Orders" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
];

function Orders() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("all");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const status = activeTab === "all" ? undefined : activeTab;
        const response = await orderApi.getAll(status);
        setOrders(response.data.data || []);
      } catch {
        setOrders([]);
        showToast("Unable to load orders.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [activeTab, showToast]);

  return (
    <div className={`container page-content ${styles.page}`}>
      <h1 className="section-title">My Orders</h1>

      <div className={styles.tabs}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`${styles.tab} ${activeTab === tab.id ? styles.activeTab : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader message="Loading orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No orders found"
          description="Orders you place will appear here."
        />
      ) : (
        <div className={styles.list}>
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
