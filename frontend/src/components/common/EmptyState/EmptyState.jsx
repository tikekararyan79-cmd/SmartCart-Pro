import Button from "../Button/Button.jsx";
import styles from "./EmptyState.module.css";

function EmptyState({
  icon = "📦",
  title = "Nothing here yet",
  description = "",
  actionLabel,
  onAction,
}) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon} aria-hidden="true">{icon}</span>
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.description}>{description}</p>}
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
