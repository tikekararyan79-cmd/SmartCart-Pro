import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import checkoutApi from "../../api/checkoutApi.js";
import userApi from "../../api/userApi.js";
import { useCart } from "../../hooks/useCart.js";
import { useToast } from "../../hooks/useToast.js";
import { PAYMENT_METHODS } from "../../utils/constants.js";
import AddressForm from "../../components/checkout/AddressForm/AddressForm.jsx";
import PaymentSelector from "../../components/checkout/PaymentSelector/PaymentSelector.jsx";
import OrderSummary from "../../components/checkout/OrderSummary/OrderSummary.jsx";
import Button from "../../components/common/Button/Button.jsx";
import Loader from "../../components/common/Loader/Loader.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import styles from "./Checkout.module.css";

function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const { items, summary, coupon, fetchCart } = useCart();

  const buyNow = location.state?.buyNow;
  const isBuyNow = Boolean(buyNow);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS.COD);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [checkoutSummary, setCheckoutSummary] = useState(summary);
  const [checkoutItems, setCheckoutItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  const payloadBase = useMemo(
    () => ({
      source: isBuyNow ? "buy_now" : "cart",
      address_id: selectedAddressId,
      payment_method: paymentMethod,
      coupon_code: coupon?.code || null,
      items: isBuyNow
        ? [{ product_id: buyNow.productId, quantity: buyNow.quantity || 1 }]
        : undefined,
    }),
    [isBuyNow, buyNow, selectedAddressId, paymentMethod, coupon]
  );

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const addressRes = await userApi.getAddresses();
        const addressList = addressRes.data.data || [];
        setAddresses(addressList);
        const defaultAddress = addressList.find((a) => a.is_default) || addressList[0];
        if (defaultAddress) setSelectedAddressId(defaultAddress.id);

        if (!isBuyNow) {
          await fetchCart(coupon?.code);
        }
      } catch {
        showToast("Unable to load checkout details.", "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isBuyNow, fetchCart, coupon?.code, showToast]);

  useEffect(() => {
    if (isBuyNow && buyNow?.product) {
      setCheckoutItems([
        {
          product_id: buyNow.productId,
          product: buyNow.product,
          quantity: buyNow.quantity || 1,
          price: buyNow.product.price,
        },
      ]);
    } else {
      setCheckoutItems(
        items.map((item) => ({
          product_id: item.product?.id,
          product: item.product,
          quantity: item.quantity,
          price: item.product?.price,
        }))
      );
    }
    setCheckoutSummary(summary);
  }, [isBuyNow, buyNow, items, summary]);

  useEffect(() => {
    const validate = async () => {
      if (!selectedAddressId) return;
      if (!isBuyNow && items.length === 0) return;
      if (isBuyNow && !buyNow?.productId) return;

      try {
        const response = await checkoutApi.validate(payloadBase);
        const data = response.data.data;
        setCheckoutSummary(data.summary);
        setCheckoutItems(data.items);
      } catch (error) {
        showToast(error.response?.data?.message || "Checkout validation failed.", "error");
      }
    };
    validate();
  }, [selectedAddressId, paymentMethod, coupon?.code, payloadBase, isBuyNow, items.length, buyNow, showToast]);

  const handleSaveAddress = async (formData) => {
    try {
      if (editingAddress) {
        await userApi.updateAddress(editingAddress.id, formData);
        showToast("Address updated.", "success");
      } else {
        const response = await userApi.createAddress(formData);
        setSelectedAddressId(response.data.data.id);
        showToast("Address saved.", "success");
      }
      const addressRes = await userApi.getAddresses();
      setAddresses(addressRes.data.data || []);
      setShowAddressForm(false);
      setEditingAddress(null);
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to save address.", "error");
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      showToast("Please select a delivery address.", "error");
      return;
    }

    setPlacing(true);
    try {
      const response = await checkoutApi.placeOrder(payloadBase);
      showToast("Order placed successfully!", "success");
      await fetchCart();
      navigate(`/orders/${response.data.data.id}/confirmation`, { replace: true });
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to place order.", "error");
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <Loader fullPage message="Loading checkout..." />;

  if (!isBuyNow && items.length === 0) {
    return (
      <div className="container page-content">
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          description="Add products to your cart before checkout."
          actionLabel="Go to Cart"
          onAction={() => navigate("/cart")}
        />
      </div>
    );
  }

  return (
    <div className={`container page-content ${styles.page}`}>
      <h1 className="section-title">{isBuyNow ? "Buy Now Checkout" : "Checkout"}</h1>

      <div className={styles.layout}>
        <div className={styles.main}>
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>Delivery Address</h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingAddress(null);
                  setShowAddressForm((open) => !open);
                }}
              >
                {showAddressForm ? "Cancel" : "Add New Address"}
              </Button>
            </div>

            {showAddressForm && (
              <AddressForm
                initialData={editingAddress}
                onSubmit={handleSaveAddress}
                onCancel={() => {
                  setShowAddressForm(false);
                  setEditingAddress(null);
                }}
              />
            )}

            <div className={styles.addressList}>
              {addresses.map((address) => (
                <label
                  key={address.id}
                  className={`${styles.addressCard} ${
                    selectedAddressId === address.id ? styles.selected : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddressId === address.id}
                    onChange={() => setSelectedAddressId(address.id)}
                  />
                  <div>
                    <p className={styles.addressName}>{address.full_name}</p>
                    <p className={styles.addressText}>
                      {address.address_line1}, {address.city}, {address.state} - {address.pincode}
                    </p>
                    <p className={styles.addressPhone}>{address.phone}</p>
                  </div>
                </label>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h2>Payment Method</h2>
            <PaymentSelector value={paymentMethod} onChange={setPaymentMethod} />
          </section>

          <Button fullWidth loading={placing} onClick={handlePlaceOrder}>
            Place Order
          </Button>
        </div>

        <OrderSummary items={checkoutItems} summary={checkoutSummary} />
      </div>
    </div>
  );
}

export default Checkout;
