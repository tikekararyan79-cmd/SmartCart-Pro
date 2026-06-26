import { useEffect, useState } from "react";
import userApi from "../../api/userApi.js";
import AddressForm from "../../components/checkout/AddressForm/AddressForm.jsx";
import Button from "../../components/common/Button/Button.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import { useToast } from "../../hooks/useToast.js";
import styles from "./Addresses.module.css";

function Addresses() {
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const response = await userApi.getAddresses();
      setAddresses(response.data.data || []);
    } catch {
      setAddresses([]);
      showToast("Unable to load addresses.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async (formData) => {
    try {
      if (editingAddress) {
        await userApi.updateAddress(editingAddress.id, formData);
        showToast("Address updated.", "success");
      } else {
        await userApi.createAddress(formData);
        showToast("Address added.", "success");
      }
      setShowForm(false);
      setEditingAddress(null);
      await fetchAddresses();
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to save address.", "error");
    }
  };

  const handleDelete = async (addressId) => {
    try {
      await userApi.deleteAddress(addressId);
      showToast("Address deleted.", "success");
      await fetchAddresses();
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to delete address.", "error");
    }
  };

  if (loading) return <Loader message="Loading addresses..." />;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className="section-title">Saved Addresses</h2>
          <p className="section-subtitle">Manage your delivery addresses</p>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setEditingAddress(null);
            setShowForm((open) => !open);
          }}
        >
          {showForm ? "Cancel" : "Add Address"}
        </Button>
      </div>

      {showForm && (
        <AddressForm
          initialData={editingAddress}
          onSubmit={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingAddress(null);
          }}
        />
      )}

      {addresses.length === 0 ? (
        <EmptyState
          icon="📍"
          title="No saved addresses"
          description="Add an address for faster checkout."
        />
      ) : (
        <div className={styles.list}>
          {addresses.map((address) => (
            <article key={address.id} className={styles.card}>
              <div>
                <p className={styles.name}>
                  {address.full_name}
                  {address.is_default && <span className={styles.badge}>Default</span>}
                </p>
                <p className={styles.text}>
                  {address.address_line1}
                  {address.address_line2 ? `, ${address.address_line2}` : ""}, {address.city},{" "}
                  {address.state} - {address.pincode}
                </p>
                <p className={styles.text}>{address.phone}</p>
              </div>
              <div className={styles.actions}>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditingAddress(address);
                    setShowForm(true);
                  }}
                >
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleDelete(address.id)}>
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Addresses;
