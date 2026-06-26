import { useState } from "react";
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
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    showToast("Logged out successfully.", "success");
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={styles.navbar}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo} onClick={closeMenu}>
          <span className={styles.logoIcon} aria-hidden="true">🛒</span>
          <span className={styles.logoText}>{APP_NAME}</span>
        </Link>

        <div className={styles.searchWrapper}>
          <SearchBar />
        </div>

        <button
          type="button"
          className={styles.menuToggle}
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          <span className={styles.menuIcon} aria-hidden="true">
            {menuOpen ? "✕" : "☰"}
          </span>
        </button>

        <nav
          id="main-nav"
          className={`${styles.navLinks} ${menuOpen ? styles.navOpen : ""}`}
        >
          {isAuthenticated ? (
            <div className={styles.accountMenu}>
              {user?.role === "admin" && (
                <Link to="/admin" className={styles.navLink} onClick={closeMenu}>
                  <span className={styles.navIcon} aria-hidden="true">⚙️</span>
                  <span className={styles.navLabel}>Admin Panel</span>
                </Link>
              )}
              <Link to="/account" className={styles.navLink} onClick={closeMenu}>
                <span className={styles.navIcon} aria-hidden="true">👤</span>
                <span className={styles.navLabel}>{user?.name?.split(" ")[0] || "Account"}</span>
              </Link>
              <button type="button" onClick={handleLogout} className={styles.navLink}>
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className={styles.navLink} onClick={closeMenu}>
              <span className={styles.navIcon} aria-hidden="true">👤</span>
              <span className={styles.navLabel}>Login</span>
            </Link>
          )}

          <Link to="/wishlist" className={styles.navLink} onClick={closeMenu}>
            <span className={styles.navIcon} aria-hidden="true">♥</span>
            <span className={styles.navLabel}>Wishlist</span>
          </Link>

          <Link to="/cart" className={styles.navLink} onClick={closeMenu}>
            <span className={styles.navIcon} aria-hidden="true">🛍</span>
            <span className={styles.navLabel}>Cart</span>
            {itemCount > 0 && <span className={styles.badge}>{itemCount}</span>}
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
