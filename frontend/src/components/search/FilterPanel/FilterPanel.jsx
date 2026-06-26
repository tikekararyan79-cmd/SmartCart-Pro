import { useEffect, useState } from "react";
import categoryApi from "../../../api/categoryApi.js";
import brandApi from "../../../api/brandApi.js";
import { RATING_FILTER_OPTIONS } from "../../../utils/constants.js";
import styles from "./FilterPanel.module.css";

function FilterPanel({ filters, onChange }) {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  useEffect(() => {
    categoryApi.getAll().then((r) => setCategories(r.data.data || []));
    brandApi.getAll().then((r) => setBrands(r.data.data || []));
  }, []);

  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <aside className={styles.panel}>
      <h3 className={styles.title}>Filters</h3>

      <div className={styles.group}>
        <label className={styles.label}>Category</label>
        <select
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
        <label className={styles.label}>Brand</label>
        <select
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
        <label className={styles.label}>Price Range (₹)</label>
        <div className={styles.priceRow}>
          <input
            type="number"
            placeholder="Min"
            className={styles.input}
            value={filters.min_price || ""}
            onChange={(e) => update("min_price", e.target.value)}
          />
          <span>—</span>
          <input
            type="number"
            placeholder="Max"
            className={styles.input}
            value={filters.max_price || ""}
            onChange={(e) => update("max_price", e.target.value)}
          />
        </div>
      </div>

      <div className={styles.group}>
        <label className={styles.label}>Rating</label>
        <select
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
    </aside>
  );
}

export default FilterPanel;
