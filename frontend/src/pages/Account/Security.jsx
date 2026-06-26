import Input from "../../components/common/Input/Input.jsx";
import Button from "../../components/common/Button/Button.jsx";
import styles from "./Security.module.css";

function Security() {
  return (
    <div>
      <h2 className="section-title">Security</h2>
      <p className="section-subtitle">Manage your password and account security</p>
      <form className={styles.form}>
        <Input label="Current Password" type="password" />
        <Input label="New Password" type="password" />
        <Input label="Confirm New Password" type="password" />
        <Button>Change Password</Button>
      </form>
      <p className={styles.note}>Change password — Phase 6</p>
    </div>
  );
}

export default Security;
