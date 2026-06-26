import { useNavigate } from "react-router-dom";
import Button from "../../common/Button/Button.jsx";
import { useToast } from "../../../hooks/useToast.js";
import shareProduct from "../../../services/shareProduct.js";
import styles from "./ProductActions.module.css";

function ProductActions({ product, disabled }) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleWishlist = () => {
    showToast("Wishlist feature coming in Phase 5!", "info");
  };

  const handleShare = async () => {
    const result = await shareProduct(product);
    showToast(result.message || "Product link shared!", result.success ? "success" : "info");
  };

  const handleAddToCart = () => {
    showToast("Add to Cart coming in Phase 4!", "info");
  };

  const handleBuyNow = () => {
    showToast("Checkout coming in Phase 4!", "info");
    navigate("/cart");
  };

  return (
    <div className={styles.actions}>
      <div className={styles.row}>
        <Button
          variant="primary"
          fullWidth
          className={styles.flex1}
          disabled={disabled}
          onClick={handleAddToCart}
        >
          Add to Cart
        </Button>
        <Button variant="secondary" disabled={disabled} onClick={handleBuyNow}>
          Buy Now
        </Button>
      </div>
      <div className={styles.row}>
        <button type="button" className={styles.iconBtn} onClick={handleWishlist} aria-label="Wishlist">
          ♥
        </button>
        <button type="button" className={styles.iconBtn} onClick={handleShare} aria-label="Share">
          ↗
        </button>
      </div>
    </div>
  );
}

export default ProductActions;
