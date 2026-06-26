import styles from "./Loader.module.css";

function Loader({ fullPage = false, message = "Loading..." }) {
  const content = (
    <div className={styles.loader}>
      <div className={styles.spinner} aria-hidden="true" />
      {message && <p className={styles.message}>{message}</p>}
    </div>
  );

  if (fullPage) {
    return <div className={styles.fullPage}>{content}</div>;
  }

  return content;
}

export default Loader;
