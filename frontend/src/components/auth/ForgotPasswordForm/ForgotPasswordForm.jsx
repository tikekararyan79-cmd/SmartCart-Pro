import { useState } from "react";
import { Link } from "react-router-dom";
import Input from "../../common/Input/Input.jsx";
import Button from "../../common/Button/Button.jsx";
import authApi from "../../../api/authApi.js";
import { useToast } from "../../../hooks/useToast.js";
import { isValidEmail } from "../../../utils/validators.js";
import styles from "./ForgotPasswordForm.module.css";

function ForgotPasswordForm() {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetData, setResetData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.forgotPassword(email.trim().toLowerCase());
      const data = response.data.data;
      setResetData(data);
      showToast(response.data.message, "success");
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to process request. Try again.";
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {error && <div className={styles.errorBanner}>{error}</div>}

        <Input
          label="Email"
          type="email"
          name="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <Button type="submit" fullWidth loading={loading}>
          Send Reset Link
        </Button>
      </form>

      {resetData?.reset_token && (
        <div className={styles.successBanner}>
          <strong>Development reset token</strong>
          <p className={styles.devNote}>
            In production this would be sent by email. Copy the token below to reset your password.
          </p>
          <code className={styles.tokenBox}>{resetData.reset_token}</code>
          <Link to={`/reset-password?token=${encodeURIComponent(resetData.reset_token)}`}>
            <Button variant="secondary" fullWidth>
              Go to Reset Password
            </Button>
          </Link>
        </div>
      )}
    </>
  );
}

export default ForgotPasswordForm;
