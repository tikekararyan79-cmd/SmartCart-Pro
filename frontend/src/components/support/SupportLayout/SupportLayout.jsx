import { Link } from "react-router-dom";
import Breadcrumb from "../../layout/Breadcrumb/Breadcrumb.jsx";
import styles from "./SupportLayout.module.css";

function SupportLayout({ title, subtitle, breadcrumbItems, sidebarLinks, children }) {
  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className="container">
          <h1 className={styles.heroTitle}>{title}</h1>
          {subtitle && <p className={styles.heroSubtitle}>{subtitle}</p>}
        </div>
      </div>

      <div className={`container page-content ${styles.content}`}>
        {breadcrumbItems && (
          <div className={styles.breadcrumb}>
            <Breadcrumb items={breadcrumbItems} />
          </div>
        )}
        <div className={styles.layout}>
          {sidebarLinks?.length > 0 && (
            <aside className={styles.sidebar}>
              <nav className={styles.sidebarNav}>
                {sidebarLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`${styles.sidebarLink} ${link.active ? styles.active : ""}`}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </aside>
          )}
          <div className={styles.main}>{children}</div>
        </div>
      </div>
    </div>
  );
}

export default SupportLayout;
