import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import productApi from "../../api/productApi.js";
import ProductCard from "../../components/product/ProductCard/ProductCard.jsx";
import ProductCardSkeleton from "../../components/product/ProductCardSkeleton/ProductCardSkeleton.jsx";
import FilterPanel from "../../components/search/FilterPanel/FilterPanel.jsx";
import SortDropdown from "../../components/search/SortDropdown/SortDropdown.jsx";
import Button from "../../components/common/Button/Button.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import { useToast } from "../../hooks/useToast.js";
import styles from "./Products.module.css";

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, total: 0, total_pages: 0 });

  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page")) || 1;
  const [filters, setFilters] = useState({
    category: searchParams.get("category") || "",
    brand: searchParams.get("brand") || "",
    min_price: searchParams.get("min_price") || "",
    max_price: searchParams.get("max_price") || "",
    rating: searchParams.get("rating") || "",
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort, page, per_page: 20, ...filters };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await productApi.getAll(params);
      setProducts(res.data.data || []);
      setMeta(res.data.meta || {});
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [sort, page, filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSortChange = (value) => {
    setSearchParams((prev) => {
      prev.set("sort", value);
      prev.set("page", "1");
      return prev;
    });
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setSearchParams((prev) => {
      Object.entries(newFilters).forEach(([k, v]) => {
        if (v) prev.set(k, v);
        else prev.delete(k);
      });
      prev.set("page", "1");
      return prev;
    });
  };

  const handleWishlist = () => showToast("Wishlist coming in Phase 5!", "info");

  return (
    <div className={`container page-content ${styles.page}`}>
      <div className={styles.header}>
        <h1 className="section-title">All Products</h1>
        <SortDropdown value={sort} onChange={handleSortChange} />
      </div>

      <div className={styles.layout}>
        <FilterPanel filters={filters} onChange={handleFilterChange} />

        <div className={styles.main}>
          {!loading && meta.total > 0 && (
            <p className={styles.resultCount}>{meta.total} products found</p>
          )}

          {loading ? (
            <div className={styles.grid}>
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState icon="🛍️" title="No products found" description="Try adjusting your filters." />
          ) : (
            <div className={styles.grid}>
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onWishlist={handleWishlist} />
              ))}
            </div>
          )}

          {meta.total_pages > 1 && (
            <div className={styles.pagination}>
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setSearchParams((p) => { p.set("page", String(page - 1)); return p; })}
              >
                Previous
              </Button>
              <span>Page {page} of {meta.total_pages}</span>
              <Button
                variant="secondary"
                disabled={page >= meta.total_pages}
                onClick={() => setSearchParams((p) => { p.set("page", String(page + 1)); return p; })}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Products;
