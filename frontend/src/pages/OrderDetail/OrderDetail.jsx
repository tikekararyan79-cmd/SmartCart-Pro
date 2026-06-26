import { useParams } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";

function OrderDetail() {
  const { orderId } = useParams();

  return (
    <div className="container page-content">
      <h1 className="section-title">Order #{orderId}</h1>
      <EmptyState
        icon="📦"
        title="Order details — Phase 5"
        description="Tracking, invoice, and buy again functionality."
      />
    </div>
  );
}

export default OrderDetail;
