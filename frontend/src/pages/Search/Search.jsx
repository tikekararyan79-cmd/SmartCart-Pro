import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import searchApi from "../../api/searchApi.js";
import ProductCard from "../../components/product/ProductCard/ProductCard.jsx";
import ProductCardSkeleton from "../../components/product/ProductCardSkeleton/ProductCardSkeleton.jsx";
import FilterPanel from "../../components/search/FilterPanel/FilterPanel.jsx";
import SortDropdown from "../../components/search/SortDropdown/SortDropdown.jsx";
import Button from "../../components/common/Button/Button.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import { useToast } from "../../hooks/useToast.js";
import styles from "./Search.module.css";

function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const query = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || (query ? "relevance" : "newest");
  const page = Number(searchParams.get("page")) || 1;

  const [filters, setFilters] = useState({
    category: searchParams.get("category") || "",
    brand: searchParams.get("brand") || "",
    min_price: searchParams.get("min_price") || "",
    max_price: searchParams.get("max_price") || "",
    rating: searchParams.get("rating") || "",
  });

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ total: 0, total_pages: 0 });

  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const params = { q: query, sort, page, per_page: 20, ...filters };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await searchApi.search(params);
      setProducts(res.data.data || []);
      setMeta(res.data.meta || {});
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [query, sort, page, filters]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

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

  return (
    <div className={`container page-content ${styles.page}`}>
      <div className={styles.header}>
        <div>
          <h1 className="section-title">
            {query ? `Results for "${query}"` : "Search Products"}
          </h1>
          {!loading && meta.total !== undefined && (
            <p className={styles.subtitle}>{meta.total} results found</p>
          )}
        </div>
        <SortDropdown
          value={sort}
          onChange={(v) =>
            setSearchParams((p) => {
              p.set("sort", v);
              p.set("page", "1");
              return p;
            })
          }
        />
      </div>

      <div className={styles.layout}>
        <FilterPanel filters={filters} onChange={handleFilterChange} />
        <div className={styles.main}>
          {loading ? (
            <div className={styles.grid}>
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No results found"
              description="Try different keywords or adjust filters."
            />
          ) : (
            <div className={styles.grid}>
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onWishlist={() => showToast("Wishlist coming in Phase 5!", "info")}
                />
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

export default Search;
