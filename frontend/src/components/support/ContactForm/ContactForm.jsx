import { useState } from "react";
import Input from "../../common/Input/Input.jsx";
import Button from "../../common/Button/Button.jsx";
import styles from "./ContactForm.module.css";

const INITIAL = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
  category: "",
};

function ContactForm({ categories, onSubmit, loading }) {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = "Name is required.";
    if (!form.email.trim()) nextErrors.email = "Email is required.";
    if (!form.subject.trim()) nextErrors.subject = "Subject is required.";
    if (!form.message.trim()) nextErrors.message = "Message is required.";
    if (!form.category) nextErrors.category = "Please select a category.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      subject: form.subject.trim(),
      message: form.message.trim(),
    });
    setForm(INITIAL);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.grid}>
        <Input
          label="Full Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="Your name"
        />
        <Input
          label="Email Address"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="you@example.com"
        />
        <Input
          label="Phone (optional)"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          error={errors.phone}
          placeholder="10-digit mobile number"
        />
        <div className={styles.group}>
          <label htmlFor="category" className={styles.label}>Inquiry Category</label>
          <select
            id="category"
            name="category"
            className={`${styles.select} ${errors.category ? styles.selectError : ""}`}
            value={form.category}
            onChange={handleChange}
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.label}</option>
            ))}
          </select>
          {errors.category && <span className={styles.error}>{errors.category}</span>}
        </div>
      </div>

      <Input
        label="Subject"
        name="subject"
        value={form.subject}
        onChange={handleChange}
        error={errors.subject}
        placeholder="Brief summary of your inquiry"
      />

      <div className={styles.group}>
        <label htmlFor="message" className={styles.label}>Message</label>
        <textarea
          id="message"
          name="message"
          className={`${styles.textarea} ${errors.message ? styles.textareaError : ""}`}
          rows={6}
          value={form.message}
          onChange={handleChange}
          placeholder="Describe your issue or question in detail..."
        />
        {errors.message && <span className={styles.error}>{errors.message}</span>}
      </div>

      <Button type="submit" loading={loading} fullWidth>
        Submit Inquiry
      </Button>
    </form>
  );
}

export default ContactForm;
