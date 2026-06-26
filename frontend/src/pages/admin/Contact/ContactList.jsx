import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import adminApi, { downloadBlob } from "../../../api/adminApi.js";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Button from "../../../components/common/Button/Button.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import Pagination from "../../../components/common/Pagination/Pagination.jsx";
import { useToast } from "../../../hooks/useToast.js";
import styles from "./ContactList.module.css";

const CATEGORIES = ["", "general", "order", "product", "account", "other"];
const STATUSES = ["", "new", "in_progress", "resolved"];

const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "—";

function StatusBadge({ status }) {
  const tone =
    status === "new"
      ? styles.badgeNew
      : status === "in_progress"
        ? styles.badgeProgress
        : status === "resolved"
          ? styles.badgeResolved
          : styles.badge;
  return <span className={`${styles.badge} ${tone}`}>{status?.replace(/_/g, " ")}</span>;
}

function ContactList() {
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total_pages: 0 });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ status: "", category: "" });

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page: meta.page, per_page: 20 };
      if (filters.status) params.status = filters.status;
      if (filters.category) params.category = filters.category;
      const res = await adminApi.getInquiries(params);
      setInquiries(res.data.data || []);
      setMeta(res.data.meta || { page: 1, total_pages: 0 });
    } catch {
      setError("Unable to load inquiries.");
      showToast("Unable to load inquiries.", "error");
    } finally {
      setLoading(false);
    }
  }, [meta.page, filters, showToast]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const updateFilter = (key, value) => {
    setMeta((m) => ({ ...m, page: 1 }));
    setFilters((f) => ({ ...f, [key]: value }));
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await adminApi.exportContact();
      downloadBlob(res, "contact-inquiries.csv");
      showToast("Inquiries exported.", "success");
    } catch {
      showToast("Export failed.", "error");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Contact Inquiries</h1>
        <Button variant="secondary" loading={exporting} onClick={handleExport}>
          Export CSV
        </Button>
      </div>

      <div className={styles.toolbar}>
        <select
          className={styles.filterSelect}
          value={filters.status}
          onChange={(e) => updateFilter("status", e.target.value)}
        >
          <option value="">All Statuses</option>
          {STATUSES.filter(Boolean).map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
        <select
          className={styles.filterSelect}
          value={filters.category}
          onChange={(e) => updateFilter("category", e.target.value)}
        >
          <option value="">All Categories</option>
          {CATEGORIES.filter(Boolean).map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader message="Loading inquiries..." />
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : (
        <>
          <AdminTable
            columns={[
              {
                key: "reference",
                label: "Reference",
                render: (r) => (
                  <Link to={`/admin/contact/${r.id}`} className={styles.link}>
                    {r.reference}
                  </Link>
                ),
              },
              { key: "name", label: "Name" },
              { key: "email", label: "Email" },
              { key: "subject", label: "Subject" },
              { key: "category", label: "Category" },
              {
                key: "status",
                label: "Status",
                render: (r) => <StatusBadge status={r.status} />,
              },
              { key: "created_at", label: "Date", render: (r) => formatDateTime(r.created_at) },
            ]}
            rows={inquiries}
            emptyMessage="No inquiries found."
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

export default ContactList;
