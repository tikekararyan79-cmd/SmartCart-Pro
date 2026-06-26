/* PaymentSelector — Phase 4 */
import { PAYMENT_METHODS } from "../../../utils/constants.js";

function PaymentSelector({ value, onChange }) {
  return (
    <div>
      <label>
        <input
          type="radio"
          name="payment"
          value={PAYMENT_METHODS.COD}
          checked={value === PAYMENT_METHODS.COD}
          onChange={() => onChange(PAYMENT_METHODS.COD)}
        />
        Cash on Delivery
      </label>
      <label>
        <input
          type="radio"
          name="payment"
          value={PAYMENT_METHODS.UPI}
          checked={value === PAYMENT_METHODS.UPI}
          onChange={() => onChange(PAYMENT_METHODS.UPI)}
        />
        UPI (Placeholder)
      </label>
    </div>
  );
}

export default PaymentSelector;
