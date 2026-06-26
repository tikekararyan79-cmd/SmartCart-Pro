import { Link, useNavigate, useParams } from "react-router-dom";
import { getHelpTopic, HELP_TOPIC_LIST } from "../../data/helpTopics.js";
import SupportLayout from "../../components/support/SupportLayout/SupportLayout.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import Button from "../../components/common/Button/Button.jsx";
import styles from "./HelpTopic.module.css";

function HelpTopic() {
  const { topic } = useParams();
  const navigate = useNavigate();
  const topicData = getHelpTopic(topic);

  if (!topicData) {
    return (
      <div className="container page-content">
        <EmptyState
          icon="❓"
          title="Help topic not found"
          actionLabel="Back to Help Center"
          onAction={() => navigate("/help")}
        />
      </div>
    );
  }

  const sidebarLinks = [
    { to: "/help", label: "Help Center" },
    ...HELP_TOPIC_LIST.map((item) => ({
      to: `/help/${item.id}`,
      label: item.title,
      active: item.id === topic,
    })),
    { to: "/faq", label: "FAQ" },
    { to: "/contact", label: "Contact Us" },
  ];

  return (
    <SupportLayout
      title={topicData.title}
      subtitle={topicData.description}
      breadcrumbItems={[
        { label: "Help Center", path: "/help" },
        { label: topicData.title },
      ]}
      sidebarLinks={sidebarLinks}
    >
      <div className={styles.articles}>
        {topicData.articles.map((article) => (
          <article key={article.title} className={styles.article}>
            <h2>{article.title}</h2>
            <p>{article.body}</p>
          </article>
        ))}
      </div>

      <div className={styles.footer}>
        <p>Didn&apos;t find what you need?</p>
        <Link to="/contact"><Button>Contact Support</Button></Link>
      </div>
    </SupportLayout>
  );
}

export default HelpTopic;
