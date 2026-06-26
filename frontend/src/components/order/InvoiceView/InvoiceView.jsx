import styles from "./InvoiceView.module.css";

function InvoiceView({ invoice }) {
  return (
    <div className={styles.invoice}>
      <h3 className={styles.title}>Invoice</h3>
      <p className={styles.message}>{invoice?.message}</p>
      {invoice?.order_number && (
        <p className={styles.meta}>Order: {invoice.order_number}</p>
      )}
      <p className={styles.note}>PDF invoice download — coming in a future release.</p>
    </div>
  );
}

export default InvoiceView;
