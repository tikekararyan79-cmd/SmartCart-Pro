import { Link } from "react-router-dom";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import Button from "../../common/Button/Button.jsx";
import styles from "./CartSummary.module.css";

function CartSummary({
  summary,
  coupon,
  onCheckout,
  checkoutLabel = "Proceed to Checkout",
  showCheckout = true,
}) {
  const {
    subtotal = 0,
    delivery_charge = 0,
    tax = 0,
    discount = 0,
    grand_total = 0,
  } = summary || {};

  return (
    <aside className={styles.summary}>
      <h3 className={styles.title}>Order Summary</h3>

      <div className={styles.row}>
        <span>Subtotal</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      {coupon && (
        <div className={styles.row}>
          <span>Coupon ({coupon.code})</span>
          <span className={styles.discount}>-{formatCurrency(discount)}</span>
        </div>
      )}
      <div className={styles.row}>
        <span>Delivery</span>
        <span>{delivery_charge === 0 ? "FREE" : formatCurrency(delivery_charge)}</span>
      </div>
      <div className={styles.row}>
        <span>Tax (GST)</span>
        <span>{formatCurrency(tax)}</span>
      </div>

      <div className={`${styles.row} ${styles.total}`}>
        <span>Grand Total</span>
        <span>{formatCurrency(grand_total)}</span>
      </div>

      {showCheckout && (
        <Button fullWidth onClick={onCheckout}>
          {checkoutLabel}
        </Button>
      )}

      <Link to="/products" className={styles.continue}>
        Continue Shopping
      </Link>
    </aside>
  );
}

export default CartSummary;
