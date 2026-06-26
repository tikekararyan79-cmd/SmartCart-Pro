import { useEffect, useState } from "react";
import adminApi from "../../../api/adminApi.js";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Button from "../../../components/common/Button/Button.jsx";
import Input from "../../../components/common/Input/Input.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import Modal from "../../../components/common/Modal/Modal.jsx";
import { useToast } from "../../../hooks/useToast.js";
import styles from "./BrandList.module.css";

const EMPTY_FORM = { name: "", slug: "", logo_url: "", is_active: true };

function BrandList() {
  const { showToast } = useToast();
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const fetchBrands = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getBrands();
      setBrands(res.data.data || []);
    } catch {
      setError("Unable to load brands.");
      showToast("Unable to load brands.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, [showToast]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (brand) => {
    setEditingId(brand.id);
    setForm({
      name: brand.name || "",
      slug: brand.slug || "",
      logo_url: brand.logo_url || "",
      is_active: brand.is_active ?? true,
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
      const payload = { ...form };
      if (!payload.slug) delete payload.slug;
      if (editingId) {
        await adminApi.updateBrand(editingId, payload);
        showToast("Brand updated.", "success");
      } else {
        await adminApi.createBrand(payload);
        showToast("Brand created.", "success");
      }
      closeModal();
      fetchBrands();
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to save brand.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (brand) => {
    setTogglingId(brand.id);
    try {
      await adminApi.setBrandStatus(brand.id, !brand.is_active);
      showToast(`Brand ${brand.is_active ? "deactivated" : "activated"}.`, "success");
      fetchBrands();
    } catch {
      showToast("Unable to update brand status.", "error");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Brands</h1>
        <Button onClick={openAdd}>Add Brand</Button>
      </div>

      {loading ? (
        <Loader message="Loading brands..." />
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : (
        <AdminTable
          columns={[
            { key: "name", label: "Name" },
            { key: "slug", label: "Slug" },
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
                  {r.is_active ? "Active" : "Inactive"}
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
          rows={brands}
          emptyMessage="No brands found."
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingId ? "Edit Brand" : "Add Brand"}
      >
        <form className={styles.form} onSubmit={handleSubmit}>
          <Input
            label="Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <Input
            label="Slug (optional)"
            name="slug"
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
          />
          <Input
            label="Logo URL (optional)"
            name="logo_url"
            value={form.logo_url}
            onChange={(e) => setForm((f) => ({ ...f, logo_url: e.target.value }))}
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

export default BrandList;
