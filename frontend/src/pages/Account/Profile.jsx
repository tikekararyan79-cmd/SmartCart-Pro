import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useToast } from "../../hooks/useToast.js";
import Input from "../../components/common/Input/Input.jsx";
import Button from "../../components/common/Button/Button.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import { isValidPhone } from "../../utils/validators.js";
import styles from "./Profile.module.css";

function Profile() {
  const { user, updateProfile, fetchProfile } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({ name: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(!user);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = user || (await fetchProfile());
        setForm({
          name: profile?.name || "",
          phone: profile?.phone || "",
        });
      } catch {
        showToast("Unable to load profile.", "error");
      } finally {
        setPageLoading(false);
      }
    };

    loadProfile();
  }, [user, fetchProfile, showToast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    }
    if (form.phone && !isValidPhone(form.phone)) {
      nextErrors.phone = "Enter a valid 10-digit mobile number.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim() || null,
      });
      showToast("Profile updated successfully!", "success");
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to update profile.";
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return <Loader message="Loading profile..." />;
  }

  return (
    <div>
      <h2 className="section-title">Profile</h2>
      <p className="section-subtitle">Manage your personal information</p>

      <form className={styles.profileForm} onSubmit={handleSubmit} noValidate>
        <Input
          label="Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />
        <Input
          label="Email"
          value={user?.email || ""}
          disabled
          hint="Email cannot be changed"
        />
        <Input
          label="Phone (optional)"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="10-digit mobile"
          error={errors.phone}
        />
        <Button type="submit" loading={loading}>
          Save Changes
        </Button>
      </form>

      {user?.created_at && (
        <p className={styles.meta}>Member since {new Date(user.created_at).toLocaleDateString("en-IN")}</p>
      )}
    </div>
  );
}

export default Profile;
