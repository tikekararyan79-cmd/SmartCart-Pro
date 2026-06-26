import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Input from "../../common/Input/Input.jsx";
import Button from "../../common/Button/Button.jsx";
import { useAuth } from "../../../hooks/useAuth.js";
import { useToast } from "../../../hooks/useToast.js";
import {
  isValidEmail,
  isValidPassword,
  isValidPhone,
} from "../../../utils/validators.js";
import styles from "./SignupForm.module.css";

function SignupForm() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setSubmitError("");
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (form.phone && !isValidPhone(form.phone)) {
      nextErrors.phone = "Enter a valid 10-digit mobile number.";
    }
    if (!isValidPassword(form.password)) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setSubmitError("");

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || null,
        password: form.password,
      });
      showToast("Account created successfully!", "success");
      navigate("/", { replace: true });
    } catch (error) {
      const message =
        error.response?.data?.message || "Signup failed. Please try again.";
      setSubmitError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {submitError && <div className={styles.errorBanner}>{submitError}</div>}

      <Input
        label="Full Name"
        type="text"
        name="name"
        value={form.name}
        onChange={handleChange}
        placeholder="Your name"
        error={errors.name}
        autoComplete="name"
      />

      <Input
        label="Email"
        type="email"
        name="email"
        value={form.email}
        onChange={handleChange}
        placeholder="you@example.com"
        error={errors.email}
        autoComplete="email"
      />

      <Input
        label="Phone (optional)"
        type="tel"
        name="phone"
        value={form.phone}
        onChange={handleChange}
        placeholder="10-digit mobile"
        error={errors.phone}
        hint="Optional — for delivery updates"
        autoComplete="tel"
      />

      <Input
        label="Password"
        type="password"
        name="password"
        value={form.password}
        onChange={handleChange}
        placeholder="Min 8 characters"
        error={errors.password}
        autoComplete="new-password"
      />

      <Button type="submit" fullWidth loading={loading}>
        Create Account
      </Button>
    </form>
  );
}

export default SignupForm;
