import { Link, useNavigate, useParams } from "react-router-dom";
import { getPolicy, POLICY_LIST } from "../../data/policies.js";
import SupportLayout from "../../components/support/SupportLayout/SupportLayout.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import styles from "./PolicyPage.module.css";

function PolicyPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const policy = getPolicy(slug);

  if (!policy) {
    return (
      <div className="container page-content">
        <EmptyState
          icon="📄"
          title="Policy not found"
          actionLabel="Go to Help Center"
          onAction={() => navigate("/help")}
        />
      </div>
    );
  }

  const sidebarLinks = POLICY_LIST.map((item) => ({
    to: `/policies/${item.slug}`,
    label: item.title,
    active: item.slug === slug,
  }));

  return (
    <SupportLayout
      title={policy.title}
      subtitle={`Last updated: ${policy.lastUpdated}`}
      breadcrumbItems={[
        { label: "Help Center", path: "/help" },
        { label: policy.title },
      ]}
      sidebarLinks={sidebarLinks}
    >
      <article className={styles.article}>
        {policy.sections.map((section) => (
          <section key={section.heading} className={styles.section}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </article>

      <p className={styles.note}>
        Questions about this policy?{" "}
        <Link to="/contact">Contact our support team</Link>.
      </p>
    </SupportLayout>
  );
}

export default PolicyPage;
