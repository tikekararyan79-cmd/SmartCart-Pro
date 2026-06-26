import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import { useNavigate } from "react-router-dom";

function Cart() {
  const navigate = useNavigate();

  return (
    <div className="container page-content">
      <h1 className="section-title">Shopping Cart</h1>
      <EmptyState
        icon="🛒"
        title="Your cart is empty"
        description="Add items to your cart to see them here. Full cart functionality — Phase 4."
        actionLabel="Continue Shopping"
        onAction={() => navigate("/products")}
      />
    </div>
  );
}

export default Cart;
