import { formatDate } from "../../../utils/formatDate.js";
import EmptyState from "../../common/EmptyState/EmptyState.jsx";
import styles from "./ReviewList.module.css";

function ReviewList({ reviews = [] }) {
  if (reviews.length === 0) {
    return (
      <EmptyState
        icon="⭐"
        title="No reviews yet"
        description="Be the first to review this product."
      />
    );
  }

  return (
    <div className={styles.list}>
      {reviews.map((review) => (
        <article key={review.id} className={styles.review}>
          <div className={styles.header}>
            <span className={styles.user}>{review.user_name}</span>
            <span className={styles.date}>{formatDate(review.created_at)}</span>
          </div>
          <div className={styles.stars}>
            {"★".repeat(review.rating)}
            {"☆".repeat(5 - review.rating)}
          </div>
          {review.title && <h4 className={styles.title}>{review.title}</h4>}
          {review.comment && <p className={styles.comment}>{review.comment}</p>}
        </article>
      ))}
    </div>
  );
}

export default ReviewList;
