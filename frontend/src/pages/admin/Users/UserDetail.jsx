import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import adminApi from "../../../api/adminApi.js";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Button from "../../../components/common/Button/Button.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import { useToast } from "../../../hooks/useToast.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import styles from "./UserDetail.module.css";

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—";

const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "—";

function UserDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [blocking, setBlocking] = useState(false);

  const fetchUser = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getUser(id);
      setUser(res.data.data);
    } catch {
      setError("User not found.");
      showToast("Unable to load user.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [id, showToast]);

  const handleBlockToggle = async () => {
    setBlocking(true);
    try {
      const res = await adminApi.blockUser(id, !user.is_blocked);
      setUser(res.data.data);
      showToast(`User ${user.is_blocked ? "unblocked" : "blocked"}.`, "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to update user.", "error");
    } finally {
      setBlocking(false);
    }
  };

  if (loading) return <Loader message="Loading user..." />;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!user) return null;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Link to="/admin/users" className={styles.backLink}>
            ← Back to Users
          </Link>
          <h1 className={styles.title}>{user.name}</h1>
        </div>
        <Button
          variant={user.is_blocked ? "primary" : "secondary"}
          loading={blocking}
          onClick={handleBlockToggle}
        >
          {user.is_blocked ? "Unblock User" : "Block User"}
        </Button>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>User Info</h2>
        <div className={styles.grid}>
          <div className={styles.field}>
            <label>Email</label>
            <p>{user.email}</p>
          </div>
          <div className={styles.field}>
            <label>Phone</label>
            <p>{user.phone || "—"}</p>
          </div>
          <div className={styles.field}>
            <label>Status</label>
            <p>
              <span className={user.is_blocked ? styles.badgeBlocked : styles.badgeActive}>
                {user.is_blocked ? "Blocked" : "Active"}
              </span>
            </p>
          </div>
          <div className={styles.field}>
            <label>Total Orders</label>
            <p>{user.order_count}</p>
          </div>
          <div className={styles.field}>
            <label>Joined</label>
            <p>{formatDate(user.created_at)}</p>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Recent Orders</h2>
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
            { key: "status", label: "Status" },
            { key: "grand_total", label: "Total", render: (r) => formatCurrency(r.grand_total) },
            { key: "created_at", label: "Date", render: (r) => formatDateTime(r.created_at) },
          ]}
          rows={user.recent_orders || []}
          emptyMessage="No orders yet."
        />
      </div>
    </div>
  );
}

export default UserDetail;
