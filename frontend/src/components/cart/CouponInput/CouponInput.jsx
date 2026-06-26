import { useState } from "react";
import Input from "../../common/Input/Input.jsx";
import Button from "../../common/Button/Button.jsx";
import styles from "./CouponInput.module.css";

function CouponInput({ onApply, onClear, appliedCode, loading }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleApply = async () => {
    if (!code.trim()) {
      setError("Enter a coupon code.");
      return;
    }
    setError("");
    try {
      await onApply(code.trim());
      setCode("");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid coupon code.");
    }
  };

  return (
    <div className={styles.wrapper}>
      <h4 className={styles.title}>Apply Coupon</h4>
      {appliedCode ? (
        <div className={styles.applied}>
          <span>{appliedCode} applied</span>
          <button type="button" onClick={onClear} className={styles.removeBtn}>
            Remove
          </button>
        </div>
      ) : (
        <div className={styles.row}>
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Enter coupon code"
            error={error}
          />
          <Button onClick={handleApply} loading={loading} variant="secondary">
            Apply
          </Button>
        </div>
      )}
    </div>
  );
}

export default CouponInput;
