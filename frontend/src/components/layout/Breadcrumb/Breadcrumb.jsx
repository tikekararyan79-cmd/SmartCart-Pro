import { Link, useLocation } from "react-router-dom";
import styles from "./Breadcrumb.module.css";

function Breadcrumb({ items = [] }) {
  const location = useLocation();

  if (items.length === 0) return null;

  return (
    <nav className={styles.breadcrumb} aria-label="Breadcrumb">
      <ol className={styles.list}>
        <li>
          <Link to="/" className={styles.link}>Home</Link>
        </li>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`}>
            <span className={styles.separator}>/</span>
            {item.path && index < items.length - 1 ? (
              <Link to={item.path} className={styles.link}>{item.label}</Link>
            ) : (
              <span className={styles.current} aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default Breadcrumb;
