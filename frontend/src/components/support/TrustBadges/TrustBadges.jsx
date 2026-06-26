import styles from "./TrustBadges.module.css";

const BADGES = [
  { icon: "🔒", title: "Secure Shopping", text: "Your data is protected with industry-standard security." },
  { icon: "🚚", title: "Fast Delivery", text: "Quick dispatch and reliable delivery across India." },
  { icon: "↩️", title: "Easy Returns", text: "Hassle-free returns within 7 days on eligible items." },
  { icon: "💬", title: "Dedicated Support", text: "Our team is ready to help with orders and queries." },
];

function TrustBadges() {
  return (
    <div className={styles.grid}>
      {BADGES.map((badge) => (
        <div key={badge.title} className={styles.badge}>
          <span className={styles.icon} aria-hidden="true">{badge.icon}</span>
          <h3 className={styles.title}>{badge.title}</h3>
          <p className={styles.text}>{badge.text}</p>
        </div>
      ))}
    </div>
  );
}

export default TrustBadges;
