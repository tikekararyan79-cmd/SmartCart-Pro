import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import categoryApi from "../../api/categoryApi.js";
import ProductCard from "../../components/product/ProductCard/ProductCard.jsx";
import ProductCardSkeleton from "../../components/product/ProductCardSkeleton/ProductCardSkeleton.jsx";
import SortDropdown from "../../components/search/SortDropdown/SortDropdown.jsx";
import Breadcrumb from "../../components/layout/Breadcrumb/Breadcrumb.jsx";
import Button from "../../components/common/Button/Button.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import { useToast } from "../../hooks/useToast.js";
import styles from "./Category.module.css";

function Category() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page")) || 1;

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchCategory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await categoryApi.getBySlug(slug, { sort, page, per_page: 20 });
      setCategory(res.data.data.category);
      setProducts(res.data.data.products || []);
      setMeta(res.data.meta || {});
    } catch {
      setCategory(null);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [slug, sort, page]);

  useEffect(() => {
    fetchCategory();
  }, [fetchCategory]);

  if (loading && !category) return <Loader fullPage message="Loading category..." />;

  if (!category) {
    return (
      <div className="container page-content">
        <EmptyState icon="📂" title="Category not found" />
      </div>
    );
  }

  return (
    <div className={`container page-content ${styles.page}`}>
      <Breadcrumb items={[{ label: "Categories", path: "/products" }, { label: category.name }]} />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{category.name}</h1>
          {category.description && <p className={styles.desc}>{category.description}</p>}
          <p className={styles.count}>{meta.total || 0} products</p>
        </div>
        <SortDropdown
          value={sort}
          onChange={(v) => setSearchParams({ sort: v, page: "1" })}
        />
      </div>

      {loading ? (
        <div className={styles.grid}>
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState icon="📦" title="No products in this category" />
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
            onClick={() => setSearchParams({ sort, page: String(page - 1) })}
          >
            Previous
          </Button>
          <span>Page {page} of {meta.total_pages}</span>
          <Button
            variant="secondary"
            disabled={page >= meta.total_pages}
            onClick={() => setSearchParams({ sort, page: String(page + 1) })}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

export default Category;
