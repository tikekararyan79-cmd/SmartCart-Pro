import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import Loader from "../components/common/Loader/Loader.jsx";

function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader fullPage message="Loading..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
