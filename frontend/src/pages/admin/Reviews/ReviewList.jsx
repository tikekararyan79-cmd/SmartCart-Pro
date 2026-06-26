import { useCallback, useEffect, useState } from "react";
import adminApi from "../../../api/adminApi.js";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import Pagination from "../../../components/common/Pagination/Pagination.jsx";
import { useToast } from "../../../hooks/useToast.js";
import styles from "./ReviewList.module.css";

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—";

function ReviewList() {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total_pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleFilter, setVisibleFilter] = useState("");
  const [actionId, setActionId] = useState(null);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page: meta.page, per_page: 20 };
      if (visibleFilter !== "") params.visible = visibleFilter;
      const res = await adminApi.getReviews(params);
      setReviews(res.data.data || []);
      setMeta(res.data.meta || { page: 1, total_pages: 0 });
    } catch {
      setError("Unable to load reviews.");
      showToast("Unable to load reviews.", "error");
    } finally {
      setLoading(false);
    }
  }, [meta.page, visibleFilter, showToast]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleToggleVisibility = async (review) => {
    setActionId(review.id);
    try {
      await adminApi.setReviewVisibility(review.id, !review.is_visible);
      showToast(`Review ${review.is_visible ? "hidden" : "shown"}.`, "success");
      fetchReviews();
    } catch {
      showToast("Unable to update review visibility.", "error");
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (review) => {
    if (!window.confirm("Delete this review permanently?")) return;
    setActionId(review.id);
    try {
      await adminApi.deleteReview(review.id);
      showToast("Review deleted.", "success");
      fetchReviews();
    } catch {
      showToast("Unable to delete review.", "error");
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Reviews</h1>
        <div className={styles.toolbar}>
          <select
            className={styles.filterSelect}
            value={visibleFilter}
            onChange={(e) => {
              setVisibleFilter(e.target.value);
              setMeta((m) => ({ ...m, page: 1 }));
            }}
          >
            <option value="">All Reviews</option>
            <option value="true">Visible</option>
            <option value="false">Hidden</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Loader message="Loading reviews..." />
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : (
        <>
          <AdminTable
            columns={[
              { key: "user_name", label: "User" },
              {
                key: "rating",
                label: "Rating",
                render: (r) => (
                  <span className={styles.stars}>
                    {"★".repeat(r.rating)}
                    {"☆".repeat(5 - r.rating)}
                  </span>
                ),
              },
              { key: "title", label: "Title", render: (r) => r.title || "—" },
              {
                key: "comment",
                label: "Comment",
                render: (r) => (
                  <span className={styles.comment} title={r.comment}>
                    {r.comment || "—"}
                  </span>
                ),
              },
              { key: "created_at", label: "Date", render: (r) => formatDate(r.created_at) },
              {
                key: "actions",
                label: "Actions",
                render: (r) => (
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={`${styles.toggleBtn} ${r.is_visible ? styles.visible : styles.hidden}`}
                      onClick={() => handleToggleVisibility(r)}
                      disabled={actionId === r.id}
                    >
                      {r.is_visible ? "Visible" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(r)}
                      disabled={actionId === r.id}
                    >
                      Delete
                    </button>
                  </div>
                ),
              },
            ]}
            rows={reviews}
            emptyMessage="No reviews found."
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

export default ReviewList;
