import { Link } from "react-router-dom";
import LoginForm from "../../components/auth/LoginForm/LoginForm.jsx";
import styles from "./Auth.module.css";

function Login() {
  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <h1 className={styles.title}>Login</h1>
        <p className={styles.subtitle}>Welcome back to SmartCart Pro</p>
        <LoginForm />
        <p className={styles.footer}>
          Don&apos;t have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
