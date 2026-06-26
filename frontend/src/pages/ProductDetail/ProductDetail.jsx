import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import productApi from "../../api/productApi.js";
import reviewApi from "../../api/reviewApi.js";
import { useAuth } from "../../hooks/useAuth.js";
import { useToast } from "../../hooks/useToast.js";
import Breadcrumb from "../../components/layout/Breadcrumb/Breadcrumb.jsx";
import ProductGallery from "../../components/product/ProductGallery/ProductGallery.jsx";
import RatingStars from "../../components/product/RatingStars/RatingStars.jsx";
import StockBadge from "../../components/product/StockBadge/StockBadge.jsx";
import ProductActions from "../../components/product/ProductActions/ProductActions.jsx";
import SpecTable from "../../components/product/SpecTable/SpecTable.jsx";
import ReviewList from "../../components/product/ReviewList/ReviewList.jsx";
import ReviewForm from "../../components/product/ReviewForm/ReviewForm.jsx";
import ProductSection from "../../components/home/ProductSection/ProductSection.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import styles from "./ProductDetail.module.css";

function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [product, setProduct] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [canReview, setCanReview] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadReviews = async (productId) => {
    try {
      const res = await reviewApi.getByProduct(productId, { per_page: 20 });
      setReviews(res.data.data || []);
    } catch {
      setReviews([]);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadProduct = async () => {
      setLoading(true);
      setError(false);
      setProduct(null);
      setRecommended([]);
      setReviews([]);
      setCanReview(false);

      try {
        const res = await productApi.getBySlug(slug);
        if (cancelled) return;
        const productData = res.data.data;
        setProduct(productData);
        setReviews(productData.reviews || []);
        await loadReviews(productData.id);

        if (isAuthenticated) {
          try {
            const eligibilityRes = await reviewApi.getEligibility(productData.id);
            if (!cancelled) {
              setCanReview(Boolean(eligibilityRes.data.data?.can_review));
            }
          } catch {
            if (!cancelled) setCanReview(false);
          }
        }

        try {
          const recRes = await productApi.getRecommended(slug);
          if (!cancelled) {
            setRecommended(recRes.data.data || []);
          }
        } catch {
          if (!cancelled) setRecommended([]);
        }
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProduct();
    return () => {
      cancelled = true;
    };
  }, [slug, isAuthenticated]);

  const handleSubmitReview = async (payload) => {
    if (!product) return;
    setReviewLoading(true);
    try {
      await reviewApi.create(product.id, payload);
      showToast("Review submitted successfully.", "success");
      setCanReview(false);
      await loadReviews(product.id);
      const refreshed = await productApi.getBySlug(slug);
      setProduct(refreshed.data.data);
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to submit review.", "error");
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) return <Loader fullPage message="Loading product..." />;

  if (error || !product) {
    return (
      <div className="container page-content">
        <EmptyState
          icon="📦"
          title="Product not found"
          description="This product may have been removed or the link is incorrect."
          actionLabel="Browse Products"
          onAction={() => navigate("/products")}
        />
      </div>
    );
  }

  const outOfStock = product.stock_status === "out_of_stock";

  return (
    <div className={`container page-content ${styles.page}`}>
      <Breadcrumb
        items={[
          { label: "Products", path: "/products" },
          {
            label: product.category?.name || "Category",
            path: product.category?.slug ? `/categories/${product.category.slug}` : undefined,
          },
          { label: product.name },
        ]}
      />

      <div className={styles.layout}>
        <ProductGallery images={product.images} />

        <div className={styles.info}>
          <p className={styles.brand}>{product.brand?.name}</p>
          <h1 className={styles.title}>{product.name}</h1>
          <RatingStars rating={product.rating_avg} count={product.review_count} size="lg" />

          <div className={styles.priceBlock}>
            <span className={styles.price}>{formatCurrency(product.price)}</span>
            {product.original_price > product.price && (
              <>
                <span className={styles.original}>{formatCurrency(product.original_price)}</span>
                <span className={styles.discount}>{product.discount_percent}% off</span>
              </>
            )}
          </div>

          {product.is_deal && <span className={styles.offerBadge}>Limited Time Deal</span>}

          <div className={styles.meta}>
            <StockBadge status={product.stock_status} stock={product.stock} />
            <span className={styles.delivery}>{product.delivery_info}</span>
          </div>

          <p className={styles.shortDesc}>{product.short_description}</p>

          <ProductActions product={product} disabled={outOfStock} />
        </div>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>About this item</h2>
        <p className={styles.description}>{product.description}</p>
      </section>

      {product.specifications && Object.keys(product.specifications).length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Specifications</h2>
          <SpecTable specifications={product.specifications} />
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Customer Reviews</h2>
        {isAuthenticated && canReview && (
          <ReviewForm onSubmit={handleSubmitReview} loading={reviewLoading} />
        )}
        {isAuthenticated && !canReview && (
          <p className={styles.reviewNote}>
            Reviews are available only after your order has been delivered.
          </p>
        )}
        <ReviewList reviews={reviews} />
      </section>

      {recommended.length > 0 && (
        <ProductSection title="You may also like" products={recommended} loading={false} />
      )}
    </div>
  );
}

export default ProductDetail;
