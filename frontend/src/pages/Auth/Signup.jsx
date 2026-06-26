import { Link } from "react-router-dom";
import SignupForm from "../../components/auth/SignupForm/SignupForm.jsx";
import styles from "./Auth.module.css";

function Signup() {
  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <h1 className={styles.title}>Create Account</h1>
        <p className={styles.subtitle}>Join SmartCart Pro today</p>
        <SignupForm />
        <p className={styles.footer}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;
