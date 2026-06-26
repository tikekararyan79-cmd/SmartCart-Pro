import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import contactApi from "../../api/contactApi.js";
import { useToast } from "../../hooks/useToast.js";
import ContactForm from "../../components/support/ContactForm/ContactForm.jsx";
import SupportLayout from "../../components/support/SupportLayout/SupportLayout.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import styles from "./Contact.module.css";

const SIDEBAR_LINKS = [
  { to: "/help", label: "Help Center" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact Us", active: true },
  { to: "/about", label: "About Us" },
];

function Contact() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    contactApi
      .getCategories()
      .then((res) => setCategories(res.data.data || []))
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const response = await contactApi.submit(payload);
      const reference = response.data.data?.reference;
      showToast(
        reference
          ? `Inquiry submitted successfully. Reference: ${reference}`
          : "Inquiry submitted successfully. We will respond shortly.",
        "success"
      );
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to submit inquiry.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader fullPage message="Loading contact form..." />;

  if (loadError) {
    return (
      <div className="container page-content">
        <EmptyState
          icon="📧"
          title="Unable to load contact form"
          description="Please refresh the page or try again later."
        />
      </div>
    );
  }

  return (
    <SupportLayout
      title="Contact Us"
      subtitle="Have a question or need assistance? Send us a message and our team will get back to you."
      breadcrumbItems={[
        { label: "Help Center", path: "/help" },
        { label: "Contact Us" },
      ]}
      sidebarLinks={SIDEBAR_LINKS}
    >
      <div className={styles.layout}>
        <ContactForm
          categories={categories}
          onSubmit={handleSubmit}
          loading={submitting}
        />

        <aside className={styles.info}>
          <h2>Support Information</h2>
          <div className={styles.block}>
            <h3>Email</h3>
            <p>support@smartcartpro.com</p>
          </div>
          <div className={styles.block}>
            <h3>Response Time</h3>
            <p>We typically respond within 24–48 business hours.</p>
          </div>
          <div className={styles.block}>
            <h3>Support Hours</h3>
            <p>Monday – Saturday, 9:00 AM – 6:00 PM IST</p>
          </div>
          <div className={styles.block}>
            <h3>Quick Links</h3>
            <ul>
              <li><Link to="/help">Help Center</Link></li>
              <li><Link to="/faq">FAQ</Link></li>
              <li><Link to="/policies/returns">Return Policy</Link></li>
            </ul>
          </div>
        </aside>
      </div>
    </SupportLayout>
  );
}

export default Contact;
