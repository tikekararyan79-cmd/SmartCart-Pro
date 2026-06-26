import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import adminApi from "../../../api/adminApi.js";
import Button from "../../../components/common/Button/Button.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import { useToast } from "../../../hooks/useToast.js";
import styles from "./ContactDetail.module.css";

const STATUSES = ["new", "in_progress", "resolved"];

const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "—";

function ContactDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [inquiry, setInquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchInquiry = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getInquiry(id);
      const data = res.data.data;
      setInquiry(data);
      setStatus(data.status);
    } catch {
      setError("Inquiry not found.");
      showToast("Unable to load inquiry.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiry();
  }, [id, showToast]);

  const handleStatusUpdate = async () => {
    if (!status || status === inquiry.status) return;
    setUpdating(true);
    try {
      const res = await adminApi.updateInquiryStatus(id, status);
      setInquiry(res.data.data);
      showToast("Inquiry status updated.", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to update status.", "error");
      setStatus(inquiry.status);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <Loader message="Loading inquiry..." />;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!inquiry) return null;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Link to="/admin/contact" className={styles.backLink}>
            ← Back to Inquiries
          </Link>
          <h1 className={styles.title}>{inquiry.reference}</h1>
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
            disabled={status === inquiry.status}
            onClick={handleStatusUpdate}
          >
            Update Status
          </Button>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Inquiry Details</h2>
        <div className={styles.grid}>
          <div className={styles.field}>
            <label>Status</label>
            <p>
              <span className={styles.badge}>{inquiry.status?.replace(/_/g, " ")}</span>
            </p>
          </div>
          <div className={styles.field}>
            <label>Category</label>
            <p>{inquiry.category}</p>
          </div>
          <div className={styles.field}>
            <label>Submitted</label>
            <p>{formatDateTime(inquiry.created_at)}</p>
          </div>
          <div className={styles.field}>
            <label>Name</label>
            <p>{inquiry.name}</p>
          </div>
          <div className={styles.field}>
            <label>Email</label>
            <p>{inquiry.email}</p>
          </div>
          <div className={styles.field}>
            <label>Phone</label>
            <p>{inquiry.phone || "—"}</p>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>{inquiry.subject}</h2>
        <p className={styles.message}>{inquiry.message}</p>
      </div>
    </div>
  );
}

export default ContactDetail;
