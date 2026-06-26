import styles from "./VirtualizedListPlaceholder.module.css";

function VirtualizedListPlaceholder({ itemCount = 0, threshold = 50 }) {
  if (itemCount < threshold) return null;

  return (
    <div className={styles.banner} role="note">
      <strong>Performance note:</strong> Virtual scrolling placeholder — lists with {threshold}+
      items can switch to windowed rendering in a future update.
    </div>
  );
}

export default VirtualizedListPlaceholder;
