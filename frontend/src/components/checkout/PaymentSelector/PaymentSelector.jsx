import { PAYMENT_METHODS } from "../../../utils/constants.js";
import styles from "./PaymentSelector.module.css";

function PaymentSelector({ value, onChange }) {
  const options = [
    { id: PAYMENT_METHODS.COD, label: "Cash on Delivery", hint: "Pay when your order arrives" },
    { id: PAYMENT_METHODS.UPI, label: "UPI", hint: "Placeholder — no live payment gateway yet" },
  ];

  return (
    <div className={styles.wrapper}>
      {options.map((option) => (
        <label
          key={option.id}
          className={`${styles.option} ${value === option.id ? styles.active : ""}`}
        >
          <input
            type="radio"
            name="payment"
            value={option.id}
            checked={value === option.id}
            onChange={() => onChange(option.id)}
          />
          <div>
            <span className={styles.label}>{option.label}</span>
            <span className={styles.hint}>{option.hint}</span>
          </div>
        </label>
      ))}
    </div>
  );
}

export default PaymentSelector;
