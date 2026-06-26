import { useEffect, useState } from "react";
import categoryApi from "../../../api/categoryApi.js";
import brandApi from "../../../api/brandApi.js";
import { RATING_FILTER_OPTIONS } from "../../../utils/constants.js";
import styles from "./FilterPanel.module.css";

function FilterPanel({ filters, onChange }) {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    categoryApi.getAll().then((r) => setCategories(r.data.data || []));
    brandApi.getAll().then((r) => setBrands(r.data.data || []));
  }, []);

  const update = (key, value) => onChange({ ...filters, [key]: value });

  const activeCount = Object.values(filters).filter(Boolean).length;

  return (
    <aside className={styles.panel}>
      <div className={styles.header}>
        <h3 className={styles.title}>Filters</h3>
        <button
          type="button"
          className={styles.toggleBtn}
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
        >
          {expanded ? "Hide" : "Show"}
          {activeCount > 0 && ` (${activeCount})`}
        </button>
      </div>

      <div className={`${styles.body} ${expanded ? styles.bodyOpen : ""}`}>
        <div className={styles.group}>
          <label className={styles.label} htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            className={styles.select}
            value={filters.category || ""}
            onChange={(e) => update("category", e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className={styles.group}>
          <label className={styles.label} htmlFor="filter-brand">Brand</label>
          <select
            id="filter-brand"
            className={styles.select}
            value={filters.brand || ""}
            onChange={(e) => update("brand", e.target.value)}
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.slug}>{b.name}</option>
            ))}
          </select>
        </div>

        <div className={styles.group}>
          <span className={styles.label}>Price Range (₹)</span>
          <div className={styles.priceRow}>
            <input
              type="number"
              placeholder="Min"
              className={styles.input}
              value={filters.min_price || ""}
              onChange={(e) => update("min_price", e.target.value)}
              aria-label="Minimum price"
            />
            <span aria-hidden="true">—</span>
            <input
              type="number"
              placeholder="Max"
              className={styles.input}
              value={filters.max_price || ""}
              onChange={(e) => update("max_price", e.target.value)}
              aria-label="Maximum price"
            />
          </div>
        </div>

        <div className={styles.group}>
          <label className={styles.label} htmlFor="filter-rating">Rating</label>
          <select
            id="filter-rating"
            className={styles.select}
            value={filters.rating || ""}
            onChange={(e) => update("rating", e.target.value)}
          >
            {RATING_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className={styles.clearBtn}
          onClick={() =>
            onChange({ category: "", brand: "", min_price: "", max_price: "", rating: "" })
          }
        >
          Clear Filters
        </button>
      </div>
    </aside>
  );
}

export default FilterPanel;
