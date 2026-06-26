import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import { useCart } from "../../../hooks/useCart.js";
import { useToast } from "../../../hooks/useToast.js";
import { APP_NAME } from "../../../utils/constants.js";
import SearchBar from "../../search/SearchBar/SearchBar.jsx";
import styles from "./Navbar.module.css";

function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { itemCount } = useCart();
  const { showToast } = useToast();

  const handleLogout = async () => {
    await logout();
    showToast("Logged out successfully.", "success");
    navigate("/login");
  };

  return (
    <header className={styles.navbar}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>🛒</span>
          <span className={styles.logoText}>{APP_NAME}</span>
        </Link>

        <div className={styles.searchWrapper}>
          <SearchBar />
        </div>

        <nav className={styles.navLinks}>
          {isAuthenticated ? (
            <div className={styles.accountMenu}>
              <Link to="/account" className={styles.navLink}>
                <span className={styles.navIcon}>👤</span>
                <span className={styles.navLabel}>{user?.name?.split(" ")[0] || "Account"}</span>
              </Link>
              <button type="button" onClick={handleLogout} className={styles.navLink}>
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className={styles.navLink}>
              <span className={styles.navIcon}>👤</span>
              <span className={styles.navLabel}>Login</span>
            </Link>
          )}

          <Link to="/wishlist" className={styles.navLink}>
            <span className={styles.navIcon}>♥</span>
            <span className={styles.navLabel}>Wishlist</span>
          </Link>

          <Link to="/cart" className={styles.navLink}>
            <span className={styles.navIcon}>🛍</span>
            <span className={styles.navLabel}>Cart</span>
            {itemCount > 0 && <span className={styles.badge}>{itemCount}</span>}
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
