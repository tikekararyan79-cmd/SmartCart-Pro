import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../../hooks/useCart.js";
import { useAuth } from "../../../hooks/useAuth.js";
import { useWishlist } from "../../../hooks/useWishlist.js";
import { useToast } from "../../../hooks/useToast.js";
import Button from "../../common/Button/Button.jsx";
import shareProduct from "../../../services/shareProduct.js";
import styles from "./ProductActions.module.css";

function ProductActions({ product, disabled }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const { addItem: addToWishlist, removeItem, isInWishlist, items } = useWishlist();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const inWishlist = isInWishlist(product.id);
  const wishlistItem = items.find((item) => item.product?.id === product.id);

  const requireAuth = () => {
    showToast("Please login to continue.", "info");
    navigate("/login", { state: { from: window.location.pathname } });
    return false;
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated && !requireAuth()) return;
    setLoading(true);
    try {
      await addItem(product.id, 1);
      showToast("Added to cart!", "success");
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to add to cart.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated && !requireAuth()) return;
    navigate("/checkout", {
      state: {
        buyNow: { productId: product.id, quantity: 1, product },
      },
    });
  };

  const handleWishlist = async () => {
    if (!isAuthenticated && !requireAuth()) return;
    try {
      if (inWishlist && wishlistItem) {
        await removeItem(wishlistItem.id);
        showToast("Removed from wishlist.", "success");
      } else {
        await addToWishlist(product.id);
        showToast("Added to wishlist!", "success");
      }
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to update wishlist.", "error");
    }
  };

  const handleShare = async () => {
    const result = await shareProduct(product);
    showToast(result.message || "Product link shared!", result.success ? "success" : "info");
  };

  return (
    <div className={styles.actions}>
      <div className={styles.row}>
        <Button
          variant="primary"
          fullWidth
          className={styles.flex1}
          disabled={disabled}
          loading={loading}
          onClick={handleAddToCart}
        >
          Add to Cart
        </Button>
        <Button variant="secondary" disabled={disabled} onClick={handleBuyNow}>
          Buy Now
        </Button>
      </div>
      <div className={styles.row}>
        <button
          type="button"
          className={`${styles.iconBtn} ${inWishlist ? styles.activeWishlist : ""}`}
          onClick={handleWishlist}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
        >
          {inWishlist ? "♥" : "♡"}
        </button>
        <button type="button" className={styles.iconBtn} onClick={handleShare} aria-label="Share">
          ↗
        </button>
      </div>
    </div>
  );
}

export default ProductActions;
