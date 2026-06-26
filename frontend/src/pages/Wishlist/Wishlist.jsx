import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import { useNavigate } from "react-router-dom";

function Wishlist() {
  const navigate = useNavigate();

  return (
    <div className="container page-content">
      <h1 className="section-title">My Wishlist</h1>
      <EmptyState
        icon="♥"
        title="Your wishlist is empty"
        description="Save products you love — Phase 5."
        actionLabel="Browse Products"
        onAction={() => navigate("/products")}
      />
    </div>
  );
}

export default Wishlist;
