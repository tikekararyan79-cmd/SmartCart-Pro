import { Link } from "react-router-dom";
import Button from "../../common/Button/Button.jsx";
import styles from "./InvoiceView.module.css";

function InvoiceView({ invoice, orderId }) {
  if (!invoice?.available) {
    return (
      <div className={styles.invoice}>
        <h3 className={styles.title}>Invoice</h3>
        <p className={styles.message}>
          {invoice?.message || "Invoice will be available once your order is confirmed."}
        </p>
      </div>
    );
  }

  return (
    <div className={styles.invoice}>
      <h3 className={styles.title}>Invoice</h3>
      <p className={styles.message}>
        Invoice #{invoice.invoice_number} is ready for this order.
      </p>
      <div className={styles.actions}>
        <Link to={`/orders/${orderId}/invoice`}>
          <Button variant="secondary" size="sm">View Full Invoice</Button>
        </Link>
        <Button variant="ghost" size="sm" onClick={() => window.print()}>
          Print
        </Button>
      </div>
    </div>
  );
}

export default InvoiceView;
