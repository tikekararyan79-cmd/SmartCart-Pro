import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import adminApi from "../../../api/adminApi.js";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Button from "../../../components/common/Button/Button.jsx";
import Input from "../../../components/common/Input/Input.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import Pagination from "../../../components/common/Pagination/Pagination.jsx";
import { useToast } from "../../../hooks/useToast.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import styles from "./ProductList.module.css";

function ProductList() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total_pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [categories, setCategories] = useState([]);
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    adminApi.getCategories().then((res) => setCategories(res.data.data || [])).catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page: meta.page, per_page: 20 };
      if (search) params.search = search;
      if (categoryId) params.category_id = categoryId;
      if (activeFilter !== "") params.active = activeFilter;
      const res = await adminApi.getProducts(params);
      setProducts(res.data.data || []);
      setMeta(res.data.meta || { page: 1, total_pages: 0 });
    } catch {
      setError("Unable to load products.");
      showToast("Unable to load products.", "error");
    } finally {
      setLoading(false);
    }
  }, [meta.page, search, categoryId, activeFilter, showToast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setMeta((m) => ({ ...m, page: 1 }));
    setSearch(searchInput.trim());
  };

  const handleToggleActive = async (product) => {
    setTogglingId(product.id);
    try {
      await adminApi.setProductStatus(product.id, !product.is_active);
      showToast(`Product ${product.is_active ? "deactivated" : "activated"}.`, "success");
      fetchProducts();
    } catch {
      showToast("Unable to update product status.", "error");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Products</h1>
        <Link to="/admin/products/new">
          <Button>Add Product</Button>
        </Link>
      </div>

      <form className={styles.toolbar} onSubmit={handleSearch}>
        <Input
          className={styles.searchInput}
          placeholder="Search products..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          className={styles.filterSelect}
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setMeta((m) => ({ ...m, page: 1 }));
          }}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          className={styles.filterSelect}
          value={activeFilter}
          onChange={(e) => {
            setActiveFilter(e.target.value);
            setMeta((m) => ({ ...m, page: 1 }));
          }}
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {loading ? (
        <Loader message="Loading products..." />
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : (
        <>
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
              { key: "category", label: "Category", render: (r) => r.category?.name || "—" },
              { key: "brand", label: "Brand", render: (r) => r.brand?.name || "—" },
              { key: "price", label: "Price", render: (r) => formatCurrency(r.price) },
              { key: "stock", label: "Stock" },
              {
                key: "actions",
                label: "Actions",
                render: (r) => (
                  <div className={styles.actions}>
                    <Link to={`/admin/products/${r.id}/edit`} className={styles.link}>
                      Edit
                    </Link>
                    <button
                      type="button"
                      className={`${styles.toggleActive} ${r.is_active ? styles.active : styles.inactive}`}
                      onClick={() => handleToggleActive(r)}
                      disabled={togglingId === r.id}
                    >
                      {r.is_active ? "Active" : "Inactive"}
                    </button>
                  </div>
                ),
              },
            ]}
            rows={products}
            emptyMessage="No products found."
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

export default ProductList;
