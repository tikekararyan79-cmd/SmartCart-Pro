import { Link } from "react-router-dom";
import ProductImage from "../../common/ProductImage/ProductImage.jsx";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import Button from "../../common/Button/Button.jsx";
import styles from "./CartItem.module.css";

function CartItem({ item, onUpdateQuantity, onRemove, updating }) {
  const product = item.product;
  if (!product) return null;

  const outOfStock = product.stock_status === "out_of_stock";
  const maxQty = product.stock || 1;

  const decrease = () => {
    if (item.quantity > 1) {
      onUpdateQuantity(item.id, item.quantity - 1);
    }
  };

  const increase = () => {
    if (item.quantity < maxQty) {
      onUpdateQuantity(item.id, item.quantity + 1);
    }
  };

  return (
    <article className={styles.item}>
      <Link to={`/products/${product.slug}`} className={styles.imageLink}>
        <ProductImage
          src={product.image_url}
          alt={product.name}
          className={styles.image}
        />
      </Link>

      <div className={styles.details}>
        <Link to={`/products/${product.slug}`} className={styles.name}>
          {product.name}
        </Link>
        <p className={styles.brand}>{product.brand?.name}</p>
        <p className={styles.price}>{formatCurrency(product.price)}</p>
        {outOfStock && <p className={styles.warning}>Out of stock</p>}
      </div>

      <div className={styles.actions}>
        <div className={styles.qtyControls}>
          <button
            type="button"
            className={styles.qtyBtn}
            onClick={decrease}
            disabled={updating || item.quantity <= 1}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className={styles.qty}>{item.quantity}</span>
          <button
            type="button"
            className={styles.qtyBtn}
            onClick={increase}
            disabled={updating || item.quantity >= maxQty}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <p className={styles.lineTotal}>
          {formatCurrency(product.price * item.quantity)}
        </p>
        <Button variant="ghost" onClick={() => onRemove(item.id)} disabled={updating}>
          Remove
        </Button>
      </div>
    </article>
  );
}

export default CartItem;
