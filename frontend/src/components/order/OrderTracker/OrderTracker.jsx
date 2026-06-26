import styles from "./OrderTracker.module.css";

function OrderTracker({ timeline = [] }) {
  if (!timeline.length) return null;

  return (
    <div className={styles.tracker}>
      <h3 className={styles.title}>Order Status</h3>
      <ol className={styles.steps}>
        {timeline.map((step) => (
          <li
            key={step.status}
            className={`${styles.step} ${step.completed ? styles.completed : styles.pending}`}
          >
            <span className={styles.dot} aria-hidden="true" />
            <div>
              <p className={styles.label}>{step.label}</p>
              {step.timestamp && (
                <p className={styles.time}>
                  {new Date(step.timestamp).toLocaleString("en-IN")}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default OrderTracker;
