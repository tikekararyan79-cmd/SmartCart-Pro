import { Link } from "react-router-dom";
import { APP_NAME } from "../../../utils/constants.js";
import styles from "./Footer.module.css";

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.column}>
          <h3 className={styles.title}>{APP_NAME}</h3>
          <p className={styles.text}>
            Your trusted destination for premium online shopping. Quality products,
            fast delivery, and unbeatable deals.
          </p>
        </div>

        <div className={styles.column}>
          <h4 className={styles.heading}>Shop</h4>
          <ul className={styles.links}>
            <li><Link to="/products">All Products</Link></li>
            <li><Link to="/search">Search</Link></li>
            <li><Link to="/search?sort=discount">Today&apos;s Deals</Link></li>
          </ul>
        </div>

        <div className={styles.column}>
          <h4 className={styles.heading}>Account</h4>
          <ul className={styles.links}>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/signup">Sign Up</Link></li>
            <li><Link to="/orders">My Orders</Link></li>
            <li><Link to="/wishlist">Wishlist</Link></li>
          </ul>
        </div>

        <div className={styles.column}>
          <h4 className={styles.heading}>Support</h4>
          <ul className={styles.links}>
            <li><Link to="/help">Help Center</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
            <li><Link to="/about">About Us</Link></li>
          </ul>
        </div>

        <div className={styles.column}>
          <h4 className={styles.heading}>Policies</h4>
          <ul className={styles.links}>
            <li><Link to="/policies/shipping">Shipping Policy</Link></li>
            <li><Link to="/policies/returns">Return &amp; Refund</Link></li>
            <li><Link to="/policies/privacy">Privacy Policy</Link></li>
            <li><Link to="/policies/terms">Terms &amp; Conditions</Link></li>
            <li><Link to="/policies/cancellation">Cancellation Policy</Link></li>
          </ul>
        </div>
      </div>

      <div className={styles.bottom}>
        <div className="container">
          <p>&copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
