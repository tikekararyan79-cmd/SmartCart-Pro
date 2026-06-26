import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import categoryApi from "../../../api/categoryApi.js";
import Skeleton from "../../common/Skeleton/Skeleton.jsx";
import styles from "./CategoryNav.module.css";

function CategoryNav() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryApi
      .getAll()
      .then((res) => setCategories(res.data.data || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className={styles.nav}>
        <div className="container" style={{ display: "flex", gap: "1rem" }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} width={88} height={88} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <nav className={styles.nav} aria-label="Categories">
      <div className={`container ${styles.list}`}>
        {categories.map((cat) => (
          <Link key={cat.id} to={`/categories/${cat.slug}`} className={styles.item}>
            <img
              src={cat.image_url}
              alt={cat.name}
              className={styles.icon}
              loading="lazy"
            />
            <span className={styles.label}>{cat.name}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

export default CategoryNav;
