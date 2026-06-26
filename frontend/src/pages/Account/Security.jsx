import Input from "../../components/common/Input/Input.jsx";
import Button from "../../components/common/Button/Button.jsx";

function Security() {
  return (
    <div>
      <h2 className="section-title">Security</h2>
      <form style={{ display: "flex", flexDirection: "column", gap: "1rem", maxWidth: 480 }}>
        <Input label="Current Password" type="password" />
        <Input label="New Password" type="password" />
        <Input label="Confirm New Password" type="password" />
        <Button>Change Password</Button>
      </form>
      <p style={{ marginTop: "1rem", fontSize: "0.75rem", color: "var(--color-gray-400)" }}>
        Change password — Phase 6
      </p>
    </div>
  );
}

export default Security;
