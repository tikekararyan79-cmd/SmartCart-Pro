import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import categoryApi from "../../api/categoryApi.js";
import ProductCard from "../../components/product/ProductCard/ProductCard.jsx";
import ProductCardSkeleton from "../../components/product/ProductCardSkeleton/ProductCardSkeleton.jsx";
import SortDropdown from "../../components/search/SortDropdown/SortDropdown.jsx";
import Pagination from "../../components/common/Pagination/Pagination.jsx";
import Breadcrumb from "../../components/layout/Breadcrumb/Breadcrumb.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import { useToast } from "../../hooks/useToast.js";
import { useWishlistToggle } from "../../hooks/useWishlistToggle.js";
import styles from "./Category.module.css";

function Category() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const handleWishlist = useWishlistToggle();
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page")) || 1;

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchCategory = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await categoryApi.getBySlug(slug, { sort, page, per_page: 20 });
      setCategory(res.data.data.category);
      setProducts(res.data.data.products || []);
      setMeta(res.data.meta || {});
    } catch {
      setCategory(null);
      setProducts([]);
      setMeta({});
      setError(true);
      showToast("Unable to load category. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }, [slug, sort, page, showToast]);

  useEffect(() => {
    fetchCategory();
  }, [fetchCategory]);

  const handlePageChange = (nextPage) => {
    setSearchParams({ sort, page: String(nextPage) });
  };

  if (loading && !category) return <Loader fullPage message="Loading category..." />;

  if (!category) {
    return (
      <div className="container page-content">
        <EmptyState
          icon="📂"
          title="Category not found"
          description={error ? "We couldn't load this category right now." : "This category may no longer exist."}
          actionLabel="Browse Products"
          onAction={() => navigate("/products")}
        />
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
        <EmptyState
          icon="📦"
          title="No products in this category"
          description="Check back later or browse other categories."
          actionLabel="Browse Products"
          onAction={() => navigate("/products")}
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
  );
}

export default Category;
