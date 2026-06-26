import { NavLink, Outlet } from "react-router-dom";
import styles from "./AccountLayout.module.css";

const navItems = [
  { to: "/account", label: "Profile", end: true },
  { to: "/account/addresses", label: "Addresses" },
  { to: "/account/orders", label: "Orders" },
  { to: "/account/wishlist", label: "Wishlist" },
  { to: "/account/security", label: "Security" },
];

function AccountLayout() {
  return (
    <div className={`container page-content ${styles.layout}`}>
      <aside className={styles.sidebar}>
        <h1 className={styles.pageTitle}>My Account</h1>
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ""}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className={styles.content}>
        <Outlet />
      </div>
    </div>
  );
}

export default AccountLayout;
