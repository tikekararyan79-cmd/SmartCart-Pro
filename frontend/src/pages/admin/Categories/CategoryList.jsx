import { useEffect, useState } from "react";
import adminApi from "../../../api/adminApi.js";
import AdminTable from "../../../components/admin/AdminTable/AdminTable.jsx";
import Button from "../../../components/common/Button/Button.jsx";
import Input from "../../../components/common/Input/Input.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import Modal from "../../../components/common/Modal/Modal.jsx";
import { useToast } from "../../../hooks/useToast.js";
import styles from "./CategoryList.module.css";

const EMPTY_FORM = { name: "", slug: "", description: "", is_active: true };

function CategoryList() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getCategories();
      setCategories(res.data.data || []);
    } catch {
      setError("Unable to load categories.");
      showToast("Unable to load categories.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [showToast]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name || "",
      slug: cat.slug || "",
      description: cat.description || "",
      is_active: cat.is_active ?? true,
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
        await adminApi.updateCategory(editingId, payload);
        showToast("Category updated.", "success");
      } else {
        await adminApi.createCategory(payload);
        showToast("Category created.", "success");
      }
      closeModal();
      fetchCategories();
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to save category.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (cat) => {
    setTogglingId(cat.id);
    try {
      await adminApi.setCategoryStatus(cat.id, !cat.is_active);
      showToast(`Category ${cat.is_active ? "deactivated" : "activated"}.`, "success");
      fetchCategories();
    } catch {
      showToast("Unable to update category status.", "error");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Categories</h1>
        <Button onClick={openAdd}>Add Category</Button>
      </div>

      {loading ? (
        <Loader message="Loading categories..." />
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
          rows={categories}
          emptyMessage="No categories found."
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingId ? "Edit Category" : "Add Category"}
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
          <div>
            <label htmlFor="description" className={styles.label}>
              Description
            </label>
            <textarea
              id="description"
              className={styles.textarea}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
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

export default CategoryList;
