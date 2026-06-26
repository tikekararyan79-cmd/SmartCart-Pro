import { useEffect, useState } from "react";
import Input from "../../common/Input/Input.jsx";
import Button from "../../common/Button/Button.jsx";
import styles from "./AddressForm.module.css";

const INITIAL = {
  full_name: "",
  phone: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  pincode: "",
  address_type: "home",
  is_default: false,
};

function AddressForm({ initialData, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({ ...INITIAL, ...initialData });

  useEffect(() => {
    setForm({ ...INITIAL, ...initialData });
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.grid}>
        <Input label="Full Name" name="full_name" value={form.full_name} onChange={handleChange} />
        <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} />
        <Input
          label="Address Line 1"
          name="address_line1"
          value={form.address_line1}
          onChange={handleChange}
        />
        <Input
          label="Address Line 2 (optional)"
          name="address_line2"
          value={form.address_line2}
          onChange={handleChange}
        />
        <Input label="City" name="city" value={form.city} onChange={handleChange} />
        <Input label="State" name="state" value={form.state} onChange={handleChange} />
        <Input label="Pincode" name="pincode" value={form.pincode} onChange={handleChange} />
      </div>

      <label className={styles.checkbox}>
        <input
          type="checkbox"
          name="is_default"
          checked={form.is_default}
          onChange={handleChange}
        />
        Set as default address
      </label>

      <div className={styles.actions}>
        <Button type="submit" loading={loading}>
          Save Address
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

export default AddressForm;
