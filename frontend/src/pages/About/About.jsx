import { Link } from "react-router-dom";
import { APP_NAME } from "../../utils/constants.js";
import SupportLayout from "../../components/support/SupportLayout/SupportLayout.jsx";
import TrustBadges from "../../components/support/TrustBadges/TrustBadges.jsx";
import Button from "../../components/common/Button/Button.jsx";
import styles from "./About.module.css";

const SIDEBAR_LINKS = [
  { to: "/help", label: "Help Center" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact Us" },
  { to: "/about", label: "About Us", active: true },
];

function About() {
  return (
    <SupportLayout
      title={`About ${APP_NAME}`}
      subtitle="Your trusted destination for premium online shopping across India."
      breadcrumbItems={[{ label: "About Us" }]}
      sidebarLinks={SIDEBAR_LINKS}
    >
      <section className={styles.section}>
        <h2>Our Story</h2>
        <p>
          {APP_NAME} was founded with a simple mission: make online shopping effortless,
          trustworthy, and accessible for everyone. From electronics and fashion to home
          essentials, we curate quality products from trusted brands and deliver them to
          your doorstep with care.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Our Mission</h2>
        <p>
          We believe every customer deserves a seamless shopping experience — from discovery
          to delivery and beyond. We invest in reliable logistics, transparent policies,
          and responsive support so you can shop with confidence.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Why Choose Us</h2>
        <ul className={styles.list}>
          <li>Wide selection of quality products at competitive prices</li>
          <li>Fast and reliable delivery with real-time order tracking</li>
          <li>Secure checkout with COD and UPI payment options</li>
          <li>Hassle-free returns on eligible products</li>
          <li>Dedicated customer support team ready to help</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2>Why Customers Trust Us</h2>
        <TrustBadges />
      </section>

      <div className={styles.cta}>
        <p>Have questions? We&apos;re here to help.</p>
        <Link to="/contact"><Button>Contact Us</Button></Link>
      </div>
    </SupportLayout>
  );
}

export default About;
