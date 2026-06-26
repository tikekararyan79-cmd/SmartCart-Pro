import { useState } from "react";
import Button from "../../common/Button/Button.jsx";
import Input from "../../common/Input/Input.jsx";
import styles from "./ReviewForm.module.css";

function ReviewForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ rating: 5, title: "", comment: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.rating || Number(form.rating) < 1 || Number(form.rating) > 5) {
      nextErrors.rating = "Select a rating between 1 and 5.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit({
      rating: Number(form.rating),
      title: form.title.trim(),
      comment: form.comment.trim(),
    });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.group}>
        <label htmlFor="rating" className={styles.label}>Your Rating</label>
        <select
          id="rating"
          name="rating"
          className={styles.select}
          value={form.rating}
          onChange={handleChange}
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>{value} Star{value > 1 ? "s" : ""}</option>
          ))}
        </select>
        {errors.rating && <p className={styles.error}>{errors.rating}</p>}
      </div>

      <Input
        label="Review Title (optional)"
        name="title"
        value={form.title}
        onChange={handleChange}
        placeholder="Summarize your experience"
      />
      <Input
        label="Review Comment (optional)"
        name="comment"
        value={form.comment}
        onChange={handleChange}
        placeholder="Share details about the product"
      />

      <Button type="submit" loading={loading}>
        Submit Review
      </Button>
    </form>
  );
}

export default ReviewForm;
