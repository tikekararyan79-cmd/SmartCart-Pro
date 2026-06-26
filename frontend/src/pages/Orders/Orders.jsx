import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";

function Orders() {
  return (
    <div className="page-content">
      <div className="container">
        <h1 className="section-title">My Orders</h1>
        <EmptyState
          icon="📋"
          title="No orders yet"
          description="Your order history will appear here — Phase 5."
        />
      </div>
    </div>
  );
}

export default Orders;
