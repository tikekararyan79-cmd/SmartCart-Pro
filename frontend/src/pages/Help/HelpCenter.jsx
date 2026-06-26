import { Link } from "react-router-dom";
import { HELP_TOPIC_LIST } from "../../data/helpTopics.js";
import HelpCategoryCard from "../../components/support/HelpCategoryCard/HelpCategoryCard.jsx";
import SupportLayout from "../../components/support/SupportLayout/SupportLayout.jsx";
import Button from "../../components/common/Button/Button.jsx";
import styles from "./HelpCenter.module.css";

const SIDEBAR_LINKS = [
  { to: "/help", label: "Help Center", active: true },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact Us" },
  { to: "/about", label: "About Us" },
];

function HelpCenter() {
  return (
    <SupportLayout
      title="Help Center"
      subtitle="Find answers about orders, payments, delivery, returns, and your account."
      breadcrumbItems={[{ label: "Help Center" }]}
      sidebarLinks={SIDEBAR_LINKS}
    >
      <div className={styles.grid}>
        {HELP_TOPIC_LIST.map((topic) => (
          <HelpCategoryCard key={topic.id} topic={topic} />
        ))}
      </div>

      <section className={styles.cta}>
        <h2>Still need help?</h2>
        <p>Browse our FAQ or reach out to our support team directly.</p>
        <div className={styles.actions}>
          <Link to="/faq"><Button variant="secondary">View FAQ</Button></Link>
          <Link to="/contact"><Button>Contact Us</Button></Link>
        </div>
      </section>
    </SupportLayout>
  );
}

export default HelpCenter;
