import styles from "./RatingStars.module.css";

function RatingStars({ rating = 0, count = 0, size = "md" }) {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;

  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars) {
      stars.push("★");
    } else if (i === fullStars + 1 && hasHalf) {
      stars.push("⯨");
    } else {
      stars.push("☆");
    }
  }

  return (
    <div className={`${styles.rating} ${styles[size]}`}>
      <span className={styles.stars} aria-label={`${rating} out of 5 stars`}>
        {stars.join("")}
      </span>
      {count > 0 && <span className={styles.count}>({count})</span>}
    </div>
  );
}

export default RatingStars;
