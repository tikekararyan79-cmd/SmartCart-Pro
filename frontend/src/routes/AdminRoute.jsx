import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useToast } from "../hooks/useToast.js";
import Loader from "../components/common/Loader/Loader.jsx";

function AdminRoute() {
  const location = useLocation();
  const { isAuthenticated, user, loading } = useAuth();
  const { showToast } = useToast();

  if (loading) return <Loader fullPage message="Loading..." />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user?.role !== "admin") {
    showToast("Admin access required.", "error");
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;
