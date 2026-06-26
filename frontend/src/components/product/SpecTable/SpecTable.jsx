import styles from "./SpecTable.module.css";

function SpecTable({ specifications = {} }) {
  const entries = Object.entries(specifications);
  if (entries.length === 0) return null;

  return (
    <table className={styles.table}>
      <tbody>
        {entries.map(([key, value]) => (
          <tr key={key}>
            <td className={styles.key}>{key}</td>
            <td className={styles.value}>{String(value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default SpecTable;
