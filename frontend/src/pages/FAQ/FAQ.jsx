import { useMemo, useState } from "react";
import { FAQ_CATEGORIES, FAQ_ITEMS } from "../../data/faqData.js";
import Accordion from "../../components/support/Accordion/Accordion.jsx";
import SupportLayout from "../../components/support/SupportLayout/SupportLayout.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import styles from "./FAQ.module.css";

const SIDEBAR_LINKS = [
  { to: "/help", label: "Help Center" },
  { to: "/faq", label: "FAQ", active: true },
  { to: "/contact", label: "Contact Us" },
  { to: "/about", label: "About Us" },
];

function FAQ() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory = category === "all" || item.category === category;
      const matchesSearch =
        !query ||
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  return (
    <SupportLayout
      title="Frequently Asked Questions"
      subtitle="Search our FAQ or browse by category to find quick answers."
      breadcrumbItems={[
        { label: "Help Center", path: "/help" },
        { label: "FAQ" },
      ]}
      sidebarLinks={SIDEBAR_LINKS}
    >
      <div className={styles.toolbar}>
        <input
          type="search"
          className={styles.search}
          placeholder="Search questions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search FAQ"
        />
        <div className={styles.tabs}>
          {FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`${styles.tab} ${category === cat.id ? styles.activeTab : ""}`}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No matching questions"
          description="Try a different search term or category."
        />
      ) : (
        <Accordion items={filteredItems} />
      )}
    </SupportLayout>
  );
}

export default FAQ;
