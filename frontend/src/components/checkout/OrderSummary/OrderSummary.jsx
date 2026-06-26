import { formatCurrency } from "../../../utils/formatCurrency.js";
import styles from "./OrderSummary.module.css";

function OrderSummary({ items = [], summary, title = "Order Summary" }) {
  const {
    subtotal = 0,
    delivery_charge = 0,
    tax = 0,
    discount = 0,
    grand_total = 0,
  } = summary || {};

  return (
    <aside className={styles.summary}>
      <h3 className={styles.title}>{title}</h3>

      <ul className={styles.items}>
        {items.map((item) => (
          <li key={item.product_id || item.id} className={styles.item}>
            <span className={styles.itemName}>
              {item.product_name || item.product?.name} × {item.quantity}
            </span>
            <span>{formatCurrency((item.price || item.product?.price || 0) * item.quantity)}</span>
          </li>
        ))}
      </ul>

      <div className={styles.row}>
        <span>Subtotal</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className={styles.row}>
          <span>Discount</span>
          <span className={styles.discount}>-{formatCurrency(discount)}</span>
        </div>
      )}
      <div className={styles.row}>
        <span>Delivery</span>
        <span>{delivery_charge === 0 ? "FREE" : formatCurrency(delivery_charge)}</span>
      </div>
      <div className={styles.row}>
        <span>Tax</span>
        <span>{formatCurrency(tax)}</span>
      </div>
      <div className={`${styles.row} ${styles.total}`}>
        <span>Grand Total</span>
        <span>{formatCurrency(grand_total)}</span>
      </div>
    </aside>
  );
}

export default OrderSummary;
