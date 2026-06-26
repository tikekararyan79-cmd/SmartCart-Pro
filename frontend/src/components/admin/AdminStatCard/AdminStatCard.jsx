import styles from "./AdminStatCard.module.css";

function AdminStatCard({ label, value, hint, tone = "default" }) {
  return (
    <div className={`${styles.card} ${styles[tone]}`}>
      <p className={styles.label}>{label}</p>
      <p className={styles.value}>{value}</p>
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}

export default AdminStatCard;
