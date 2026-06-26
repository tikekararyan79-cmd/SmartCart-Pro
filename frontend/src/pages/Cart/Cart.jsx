import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../hooks/useCart.js";
import { useToast } from "../../hooks/useToast.js";
import CartItem from "../../components/cart/CartItem/CartItem.jsx";
import CartSummary from "../../components/cart/CartSummary/CartSummary.jsx";
import CouponInput from "../../components/cart/CouponInput/CouponInput.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import styles from "./Cart.module.css";

function Cart() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    items,
    summary,
    coupon,
    loading,
    updateItem,
    removeItem,
    applyCoupon,
    clearCoupon,
  } = useCart();
  const [updatingId, setUpdatingId] = useState(null);

  const handleUpdateQuantity = async (itemId, quantity) => {
    setUpdatingId(itemId);
    try {
      await updateItem(itemId, quantity);
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to update quantity.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (itemId) => {
    setUpdatingId(itemId);
    try {
      await removeItem(itemId);
      showToast("Item removed from cart.", "success");
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to remove item.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading && items.length === 0) {
    return <Loader fullPage message="Loading cart..." />;
  }

  if (items.length === 0) {
    return (
      <div className="container page-content">
        <h1 className="section-title">Shopping Cart</h1>
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          description="Add items to your cart to see them here."
          actionLabel="Continue Shopping"
          onAction={() => navigate("/products")}
        />
      </div>
    );
  }

  return (
    <div className={`container page-content ${styles.page}`}>
      <h1 className="section-title">Shopping Cart</h1>
      <p className={styles.subtitle}>{summary.item_count} items in your cart</p>

      <div className={styles.layout}>
        <div className={styles.items}>
          <CouponInput
            onApply={applyCoupon}
            onClear={clearCoupon}
            appliedCode={coupon?.code}
          />
          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={handleUpdateQuantity}
              onRemove={handleRemove}
              updating={updatingId === item.id}
            />
          ))}
        </div>

        <CartSummary
          summary={summary}
          coupon={coupon}
          onCheckout={() => navigate("/checkout", { state: { fromCart: true } })}
        />
      </div>
    </div>
  );
}

export default Cart;
