import { Link } from "react-router-dom";
import styles from "./HelpCategoryCard.module.css";

function HelpCategoryCard({ topic }) {
  return (
    <Link to={`/help/${topic.id}`} className={styles.card}>
      <span className={styles.icon} aria-hidden="true">{topic.icon}</span>
      <h3 className={styles.title}>{topic.title}</h3>
      <p className={styles.description}>{topic.description}</p>
      <span className={styles.link}>View articles →</span>
    </Link>
  );
}

export default HelpCategoryCard;
