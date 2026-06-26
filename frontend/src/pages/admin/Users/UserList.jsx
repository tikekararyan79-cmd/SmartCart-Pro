import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import adminApi, { downloadBlob } from "../../../api/adminApi.js";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Button from "../../../components/common/Button/Button.jsx";
import Input from "../../../components/common/Input/Input.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import Pagination from "../../../components/common/Pagination/Pagination.jsx";
import { useToast } from "../../../hooks/useToast.js";
import styles from "./UserList.module.css";

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—";

function UserList() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total_pages: 0 });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page: meta.page, per_page: 20 };
      if (search) params.search = search;
      const res = await adminApi.getUsers(params);
      setUsers(res.data.data || []);
      setMeta(res.data.meta || { page: 1, total_pages: 0 });
    } catch {
      setError("Unable to load users.");
      showToast("Unable to load users.", "error");
    } finally {
      setLoading(false);
    }
  }, [meta.page, search, showToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSearch = (e) => {
    e.preventDefault();
    setMeta((m) => ({ ...m, page: 1 }));
    setSearch(searchInput.trim());
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await adminApi.exportUsers();
      downloadBlob(res, "users.csv");
      showToast("Users exported.", "success");
    } catch {
      showToast("Export failed.", "error");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Users</h1>
        <Button variant="secondary" loading={exporting} onClick={handleExport}>
          Export CSV
        </Button>
      </div>

      <form className={styles.toolbar} onSubmit={handleSearch}>
        <Input
          className={styles.searchInput}
          placeholder="Search by name or email..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {loading ? (
        <Loader message="Loading users..." />
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : (
        <>
          <AdminTable
            columns={[
              {
                key: "name",
                label: "Name",
                render: (r) => (
                  <Link to={`/admin/users/${r.id}`} className={styles.link}>
                    {r.name}
                  </Link>
                ),
              },
              { key: "email", label: "Email" },
              { key: "phone", label: "Phone", render: (r) => r.phone || "—" },
              { key: "order_count", label: "Orders" },
              {
                key: "is_blocked",
                label: "Status",
                render: (r) => (
                  <span className={r.is_blocked ? styles.badgeBlocked : styles.badgeActive}>
                    {r.is_blocked ? "Blocked" : "Active"}
                  </span>
                ),
              },
              { key: "created_at", label: "Joined", render: (r) => formatDate(r.created_at) },
            ]}
            rows={users}
            emptyMessage="No users found."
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

export default UserList;
