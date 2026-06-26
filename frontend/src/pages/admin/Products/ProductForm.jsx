import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import adminApi from "../../../api/adminApi.js";
import ImageUploader from "../../../components/admin/ImageUploader/ImageUploader.jsx";
import Button from "../../../components/common/Button/Button.jsx";
import Input from "../../../components/common/Input/Input.jsx";
import Loader from "../../../components/common/Loader/Loader.jsx";
import { useToast } from "../../../hooks/useToast.js";
import styles from "./ProductForm.module.css";

const EMPTY_FORM = {
  name: "",
  slug: "",
  short_description: "",
  description: "",
  price: "",
  original_price: "",
  stock: "0",
  category_id: "",
  brand_id: "",
  delivery_days: "3",
  is_featured: false,
  is_trending: false,
  is_new_arrival: false,
  is_best_seller: false,
  is_deal: false,
  is_active: true,
};

const FLAG_FIELDS = [
  { key: "is_featured", label: "Featured" },
  { key: "is_trending", label: "Trending" },
  { key: "is_new_arrival", label: "New Arrival" },
  { key: "is_best_seller", label: "Best Seller" },
  { key: "is_deal", label: "Deal" },
  { key: "is_active", label: "Active" },
];

function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          adminApi.getCategories(),
          adminApi.getBrands(),
        ]);
        setCategories(catRes.data.data || []);
        setBrands(brandRes.data.data || []);
      } catch {
        showToast("Unable to load categories or brands.", "error");
      }
    };
    loadMeta();
  }, [showToast]);

  useEffect(() => {
    if (!isEdit) return undefined;
    const loadProduct = async () => {
      setLoading(true);
      try {
        const res = await adminApi.getProduct(id);
        const p = res.data.data;
        setForm({
          name: p.name || "",
          slug: p.slug || "",
          short_description: p.short_description || "",
          description: p.description || "",
          price: String(p.price ?? ""),
          original_price: String(p.original_price ?? ""),
          stock: String(p.stock ?? 0),
          category_id: String(p.category?.id || ""),
          brand_id: String(p.brand?.id || ""),
          delivery_days: String(p.delivery_days ?? 3),
          is_featured: p.is_featured,
          is_trending: p.is_trending,
          is_new_arrival: p.is_new_arrival,
          is_best_seller: p.is_best_seller,
          is_deal: p.is_deal,
          is_active: p.is_active ?? true,
        });
        setImages(p.images || []);
      } catch {
        showToast("Product not found.", "error");
        navigate("/admin/products");
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id, isEdit, navigate, showToast]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleUpload = async (files) => {
    setUploading(true);
    try {
      const res = await adminApi.uploadFiles(files);
      const urls = res.data.data?.urls || [];
      const newImages = urls.map((url, idx) => ({
        image_url: url,
        is_primary: images.length === 0 && idx === 0,
        sort_order: images.length + idx,
      }));
      setImages((prev) => [...prev, ...newImages]);
    } catch {
      showToast("Image upload failed.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        original_price: parseFloat(form.original_price),
        stock: parseInt(form.stock, 10) || 0,
        category_id: parseInt(form.category_id, 10),
        brand_id: parseInt(form.brand_id, 10),
        delivery_days: parseInt(form.delivery_days, 10) || 3,
        images,
      };
      if (!payload.slug) delete payload.slug;

      if (isEdit) {
        await adminApi.updateProduct(id, payload);
        showToast("Product updated.", "success");
      } else {
        await adminApi.createProduct(payload);
        showToast("Product created.", "success");
      }
      navigate("/admin/products");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to save product.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader message="Loading product..." />;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Link to="/admin/products" className={styles.backLink}>
            ← Back to Products
          </Link>
          <h1 className={styles.title}>{isEdit ? "Edit Product" : "Add Product"}</h1>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <Input
            label="Product Name"
            name="name"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            required
          />
          <Input
            label="Slug (optional)"
            name="slug"
            value={form.slug}
            onChange={(e) => updateField("slug", e.target.value)}
            hint="Auto-generated if left blank"
          />
          <Input
            label="Price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(e) => updateField("price", e.target.value)}
            required
          />
          <Input
            label="Original Price (MRP)"
            name="original_price"
            type="number"
            min="0"
            step="0.01"
            value={form.original_price}
            onChange={(e) => updateField("original_price", e.target.value)}
            required
          />
          <Input
            label="Stock"
            name="stock"
            type="number"
            min="0"
            value={form.stock}
            onChange={(e) => updateField("stock", e.target.value)}
          />
          <Input
            label="Delivery Days"
            name="delivery_days"
            type="number"
            min="1"
            value={form.delivery_days}
            onChange={(e) => updateField("delivery_days", e.target.value)}
          />
          <div>
            <label htmlFor="category_id" className={styles.label}>
              Category
            </label>
            <select
              id="category_id"
              className={styles.select}
              value={form.category_id}
              onChange={(e) => updateField("category_id", e.target.value)}
              required
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="brand_id" className={styles.label}>
              Brand
            </label>
            <select
              id="brand_id"
              className={styles.select}
              value={form.brand_id}
              onChange={(e) => updateField("brand_id", e.target.value)}
              required
            >
              <option value="">Select brand</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.fieldFull}>
            <Input
              label="Short Description"
              name="short_description"
              value={form.short_description}
              onChange={(e) => updateField("short_description", e.target.value)}
            />
          </div>
          <div className={styles.fieldFull}>
            <label htmlFor="description" className={styles.label}>
              Description
            </label>
            <textarea
              id="description"
              className={styles.textarea}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
            />
          </div>
        </div>

        <div>
          <h2 className={styles.sectionTitle}>Product Images</h2>
          <ImageUploader
            images={images}
            onChange={setImages}
            onUpload={handleUpload}
            uploading={uploading}
          />
        </div>

        <div>
          <h2 className={styles.sectionTitle}>Flags</h2>
          <div className={styles.checkboxGrid}>
            {FLAG_FIELDS.map(({ key, label }) => (
              <label key={key} className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) => updateField(key, e.target.checked)}
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        <div className={styles.actions}>
          <Button type="submit" loading={saving}>
            {isEdit ? "Save Changes" : "Create Product"}
          </Button>
          <Link to="/admin/products">
            <Button type="button" variant="secondary">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}

export default ProductForm;
