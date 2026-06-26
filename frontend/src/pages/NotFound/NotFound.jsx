import { Link } from "react-router-dom";
import Button from "../../components/common/Button/Button.jsx";
import styles from "./NotFound.module.css";

function NotFound() {
  return (
    <div className={`container page-content ${styles.page}`}>
      <h1 className={styles.code}>404</h1>
      <h2 className={`section-title ${styles.title}`}>Page Not Found</h2>
      <p className={`section-subtitle ${styles.subtitle}`}>
        The page you&apos;re looking for doesn&apos;t exist.
      </p>
      <Link to="/">
        <Button>Go Home</Button>
      </Link>
    </div>
  );
}

export default NotFound;
