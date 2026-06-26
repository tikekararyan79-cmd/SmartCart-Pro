import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";

function Checkout() {
  return (
    <div className="container page-content">
      <h1 className="section-title">Checkout</h1>
      <EmptyState
        icon="💳"
        title="Checkout — Phase 4"
        description="Address, payment (COD + UPI placeholder), and order placement."
      />
    </div>
  );
}

export default Checkout;
