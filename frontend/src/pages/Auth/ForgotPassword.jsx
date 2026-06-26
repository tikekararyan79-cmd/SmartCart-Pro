import { Link } from "react-router-dom";
import ForgotPasswordForm from "../../components/auth/ForgotPasswordForm/ForgotPasswordForm.jsx";
import styles from "./Auth.module.css";

function ForgotPassword() {
  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <h1 className={styles.title}>Forgot Password</h1>
        <p className={styles.subtitle}>
          Enter your email. In development, the reset token will be shown after submission.
        </p>
        <ForgotPasswordForm />
        <p className={styles.footer}>
          <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;
