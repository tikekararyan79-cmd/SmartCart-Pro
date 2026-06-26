import { useNavigate } from "react-router-dom";
import { useWishlist } from "../../hooks/useWishlist.js";
import { useToast } from "../../hooks/useToast.js";
import ProductCard from "../../components/product/ProductCard/ProductCard.jsx";
import ProductCardSkeleton from "../../components/product/ProductCardSkeleton/ProductCardSkeleton.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import Button from "../../components/common/Button/Button.jsx";
import styles from "./Wishlist.module.css";

function Wishlist() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { items, loading, removeItem, moveToCart } = useWishlist();

  const handleMoveToCart = async (item) => {
    try {
      await moveToCart(item.id);
      showToast("Moved to cart!", "success");
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to move to cart.", "error");
    }
  };

  const handleRemove = async (item) => {
    try {
      await removeItem(item.id);
      showToast("Removed from wishlist.", "success");
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to remove item.", "error");
    }
  };

  if (loading && items.length === 0) {
    return <Loader fullPage message="Loading wishlist..." />;
  }

  return (
    <div className={`container page-content ${styles.page}`}>
      <h1 className="section-title">My Wishlist</h1>

      {items.length === 0 ? (
        <EmptyState
          icon="♥"
          title="Your wishlist is empty"
          description="Save products you love and shop them later."
          actionLabel="Browse Products"
          onAction={() => navigate("/products")}
        />
      ) : (
        <>
          <div className={styles.grid}>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : items.map((item) => (
                  <div key={item.id} className={styles.cardWrap}>
                    <ProductCard product={item.product} />
                    <div className={styles.actions}>
                      <Button size="sm" onClick={() => handleMoveToCart(item)}>
                        Move to Cart
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => handleRemove(item)}>
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Wishlist;
