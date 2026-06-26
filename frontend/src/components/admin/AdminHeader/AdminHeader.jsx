import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import adminApi from "../../../api/adminApi.js";
import Button from "../../common/Button/Button.jsx";
import styles from "./AdminHeader.module.css";

function AdminHeader() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults(null);
      return undefined;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await adminApi.search(query.trim());
        setResults(res.data.data);
        setOpen(true);
      } catch {
        setResults(null);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className={styles.header}>
      <div className={styles.searchWrap}>
        <input
          type="search"
          className={styles.search}
          placeholder="Search products, users, orders, coupons..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results && setOpen(true)}
        />
        {open && results && (
          <div className={styles.searchResults}>
            {results.products?.length > 0 && (
              <div className={styles.group}>
                <p className={styles.groupTitle}>Products</p>
                {results.products.map((item) => (
                  <Link
                    key={`p-${item.id}`}
                    to={`/admin/products/${item.id}/edit`}
                    onClick={() => setOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            )}
            {results.orders?.length > 0 && (
              <div className={styles.group}>
                <p className={styles.groupTitle}>Orders</p>
                {results.orders.map((item) => (
                  <Link
                    key={`o-${item.id}`}
                    to={`/admin/orders/${item.id}`}
                    onClick={() => setOpen(false)}
                  >
                    {item.order_number}
                  </Link>
                ))}
              </div>
            )}
            {results.users?.length > 0 && (
              <div className={styles.group}>
                <p className={styles.groupTitle}>Users</p>
                {results.users.map((item) => (
                  <Link
                    key={`u-${item.id}`}
                    to={`/admin/users/${item.id}`}
                    onClick={() => setOpen(false)}
                  >
                    {item.name} ({item.email})
                  </Link>
                ))}
              </div>
            )}
            {results.coupons?.length > 0 && (
              <div className={styles.group}>
                <p className={styles.groupTitle}>Coupons</p>
                {results.coupons.map((item) => (
                  <button
                    key={`c-${item.id}`}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate("/admin/coupons");
                    }}
                  >
                    {item.code}
                  </button>
                ))}
              </div>
            )}
            {!results.products?.length &&
              !results.orders?.length &&
              !results.users?.length &&
              !results.coupons?.length && (
                <p className={styles.empty}>No results found.</p>
              )}
          </div>
        )}
      </div>
      <div className={styles.actions}>
        <Link to="/" className={styles.storeLink}>View Store</Link>
        <span className={styles.user}>{user?.name}</span>
        <Button variant="secondary" size="sm" onClick={handleLogout}>
          Logout
        </Button>
      </div>
    </header>
  );
}

export default AdminHeader;
