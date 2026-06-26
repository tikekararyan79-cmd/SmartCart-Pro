import { SORT_OPTIONS } from "../../../utils/constants.js";
import styles from "./SortDropdown.module.css";

function SortDropdown({ value, onChange }) {
  return (
    <div className={styles.wrapper}>
      <label htmlFor="sort" className={styles.label}>Sort by:</label>
      <select
        id="sort"
        className={styles.select}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

export default SortDropdown;
