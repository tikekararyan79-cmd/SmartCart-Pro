import { useEffect, useState } from "react";
import adminApi from "../../../api/adminApi.js";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Button from "../../../components/common/Button/Button.jsx";
import Input from "../../../components/common/Input/Input.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import Modal from "../../../components/common/Modal/Modal.jsx";
import { useToast } from "../../../hooks/useToast.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import styles from "./CouponList.module.css";

const EMPTY_FORM = {
  code: "",
  description: "",
  discount_type: "percent",
  discount_value: "",
  min_order_amount: "0",
  max_discount: "",
  usage_limit: "",
  is_active: true,
  expires_at: "",
};

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—";

function CouponList() {
  const { showToast } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const fetchCoupons = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getCoupons();
      setCoupons(res.data.data || []);
    } catch {
      setError("Unable to load coupons.");
      showToast("Unable to load coupons.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [showToast]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (coupon) => {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code || "",
      description: coupon.description || "",
      discount_type: coupon.discount_type || "percent",
      discount_value: String(coupon.discount_value ?? ""),
      min_order_amount: String(coupon.min_order_amount ?? 0),
      max_discount: coupon.max_discount != null ? String(coupon.max_discount) : "",
      usage_limit: coupon.usage_limit != null ? String(coupon.usage_limit) : "",
      is_active: coupon.is_active ?? true,
      expires_at: coupon.expires_at ? coupon.expires_at.slice(0, 10) : "",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        code: form.code,
        description: form.description || null,
        discount_type: form.discount_type,
        discount_value: parseFloat(form.discount_value),
        min_order_amount: parseFloat(form.min_order_amount) || 0,
        max_discount: form.max_discount ? parseFloat(form.max_discount) : null,
        usage_limit: form.usage_limit ? parseInt(form.usage_limit, 10) : null,
        is_active: form.is_active,
        expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
      };
      if (editingId) {
        await adminApi.updateCoupon(editingId, payload);
        showToast("Coupon updated.", "success");
      } else {
        await adminApi.createCoupon(payload);
        showToast("Coupon created.", "success");
      }
      closeModal();
      fetchCoupons();
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to save coupon.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (coupon) => {
    setTogglingId(coupon.id);
    try {
      await adminApi.setCouponStatus(coupon.id, !coupon.is_active);
      showToast(`Coupon ${coupon.is_active ? "disabled" : "enabled"}.`, "success");
      fetchCoupons();
    } catch {
      showToast("Unable to update coupon status.", "error");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Coupons</h1>
        <Button onClick={openAdd}>Add Coupon</Button>
      </div>

      {loading ? (
        <Loader message="Loading coupons..." />
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : (
        <AdminTable
          columns={[
            { key: "code", label: "Code" },
            {
              key: "discount",
              label: "Discount",
              render: (r) =>
                r.discount_type === "percent"
                  ? `${r.discount_value}%`
                  : formatCurrency(r.discount_value),
            },
            {
              key: "min_order_amount",
              label: "Min Order",
              render: (r) => formatCurrency(r.min_order_amount),
            },
            {
              key: "usage",
              label: "Usage",
              render: (r) =>
                r.usage_limit ? `${r.used_count}/${r.usage_limit}` : r.used_count,
            },
            {
              key: "expires_at",
              label: "Expires",
              render: (r) => formatDate(r.expires_at),
            },
            {
              key: "is_active",
              label: "Status",
              render: (r) => (
                <button
                  type="button"
                  className={`${styles.toggleActive} ${r.is_active ? styles.active : styles.inactive}`}
                  onClick={() => handleToggle(r)}
                  disabled={togglingId === r.id}
                >
                  {r.is_active ? "Enabled" : "Disabled"}
                </button>
              ),
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className={styles.actions}>
                  <button type="button" className={styles.editBtn} onClick={() => openEdit(r)}>
                    Edit
                  </button>
                </div>
              ),
            },
          ]}
          rows={coupons}
          emptyMessage="No coupons found."
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingId ? "Edit Coupon" : "Add Coupon"}
        size="lg"
      >
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <Input
              label="Code"
              name="code"
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              required
            />
            <div>
              <label htmlFor="discount_type" className={styles.label}>
                Discount Type
              </label>
              <select
                id="discount_type"
                className={styles.select}
                value={form.discount_type}
                onChange={(e) => setForm((f) => ({ ...f, discount_type: e.target.value }))}
              >
                <option value="percent">Percentage</option>
                <option value="flat">Flat Amount</option>
              </select>
            </div>
            <Input
              label="Discount Value"
              name="discount_value"
              type="number"
              min="0"
              step="0.01"
              value={form.discount_value}
              onChange={(e) => setForm((f) => ({ ...f, discount_value: e.target.value }))}
              required
            />
            <Input
              label="Min Order Amount"
              name="min_order_amount"
              type="number"
              min="0"
              value={form.min_order_amount}
              onChange={(e) => setForm((f) => ({ ...f, min_order_amount: e.target.value }))}
            />
            <Input
              label="Max Discount (optional)"
              name="max_discount"
              type="number"
              min="0"
              value={form.max_discount}
              onChange={(e) => setForm((f) => ({ ...f, max_discount: e.target.value }))}
            />
            <Input
              label="Usage Limit (optional)"
              name="usage_limit"
              type="number"
              min="1"
              value={form.usage_limit}
              onChange={(e) => setForm((f) => ({ ...f, usage_limit: e.target.value }))}
            />
            <Input
              label="Expires At (optional)"
              name="expires_at"
              type="date"
              value={form.expires_at}
              onChange={(e) => setForm((f) => ({ ...f, expires_at: e.target.value }))}
            />
          </div>
          <Input
            label="Description (optional)"
            name="description"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
            />
            Active
          </label>
          <div className={styles.formActions}>
            <Button type="submit" loading={saving}>
              {editingId ? "Save" : "Create"}
            </Button>
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default CouponList;
