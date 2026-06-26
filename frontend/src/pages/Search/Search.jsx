import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import searchApi from "../../api/searchApi.js";
import ProductCard from "../../components/product/ProductCard/ProductCard.jsx";
import ProductCardSkeleton from "../../components/product/ProductCardSkeleton/ProductCardSkeleton.jsx";
import FilterPanel from "../../components/search/FilterPanel/FilterPanel.jsx";
import SortDropdown from "../../components/search/SortDropdown/SortDropdown.jsx";
import Pagination from "../../components/common/Pagination/Pagination.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import { useToast } from "../../hooks/useToast.js";
import { useWishlistToggle } from "../../hooks/useWishlistToggle.js";
import styles from "./Search.module.css";

function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const handleWishlist = useWishlistToggle();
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
      setMeta({ total: 0, total_pages: 0 });
      showToast("Unable to load search results. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }, [query, sort, page, filters, showToast]);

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

  const handlePageChange = (nextPage) => {
    setSearchParams((prev) => {
      prev.set("page", String(nextPage));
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
              description="Try different keywords or adjust your filters."
            />
          ) : (
            <div className={styles.grid}>
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onWishlist={handleWishlist}
                />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            totalPages={meta.total_pages}
            onPageChange={handlePageChange}
          />
        </div>
      </div>
    </div>
  );
}

export default Search;
