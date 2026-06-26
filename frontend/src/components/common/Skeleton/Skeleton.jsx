import styles from "./Skeleton.module.css";

function Skeleton({ width, height, className = "", style = {} }) {
  return (
    <span
      className={`${styles.skeleton} ${styles.block} ${className}`}
      style={{ width, height, ...style }}
      aria-hidden="true"
    />
  );
}

export default Skeleton;
