import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Input from "../../components/common/Input/Input.jsx";
import Button from "../../components/common/Button/Button.jsx";
import authApi from "../../api/authApi.js";
import { useToast } from "../../hooks/useToast.js";
import { isValidPassword } from "../../utils/validators.js";
import styles from "./Auth.module.css";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    token: searchParams.get("token") || "",
    password: "",
    confirmPassword: "",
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
    if (!form.token.trim()) {
      nextErrors.token = "Reset token is required.";
    }
    if (!isValidPassword(form.password)) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await authApi.resetPassword({
        token: form.token.trim(),
        password: form.password,
      });
      showToast(response.data.message, "success");
      navigate("/login", { replace: true });
    } catch (error) {
      const message =
        error.response?.data?.message || "Password reset failed. Try again.";
      setSubmitError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <h1 className={styles.title}>Reset Password</h1>
        <p className={styles.subtitle}>Enter your reset token and new password</p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {submitError && <div className={styles.errorBanner}>{submitError}</div>}

          <Input
            label="Reset Token"
            type="text"
            name="token"
            value={form.token}
            onChange={handleChange}
            placeholder="Paste your reset token"
            error={errors.token}
          />

          <Input
            label="New Password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Min 8 characters"
            error={errors.password}
            autoComplete="new-password"
          />

          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter password"
            error={errors.confirmPassword}
            autoComplete="new-password"
          />

          <Button type="submit" fullWidth loading={loading}>
            Reset Password
          </Button>
        </form>

        <p className={styles.footer}>
          <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

export default ResetPassword;
