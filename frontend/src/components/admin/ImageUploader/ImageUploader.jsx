import Button from "../../common/Button/Button.jsx";
import styles from "./ImageUploader.module.css";
import { resolveUploadUrl } from "../../../api/adminApi.js";

function ImageUploader({ images, onChange, onUpload, uploading }) {
  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length) onUpload(files);
  };

  const setPrimary = (index) => {
    onChange(
      images.map((img, idx) => ({
        ...img,
        is_primary: idx === index,
      }))
    );
  };

  const removeImage = (index) => {
    const next = images.filter((_, idx) => idx !== index);
    if (next.length && !next.some((img) => img.is_primary)) {
      next[0].is_primary = true;
    }
    onChange(next);
  };

  return (
    <div className={styles.wrapper}>
      <div
        className={styles.dropzone}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        <p>Drag & drop images here or choose files</p>
        <label className={styles.fileLabel}>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => onUpload(Array.from(e.target.files || []))}
            disabled={uploading}
          />
          Choose Files
        </label>
        {uploading && <p className={styles.uploading}>Uploading...</p>}
      </div>

      {images.length > 0 && (
        <div className={styles.grid}>
          {images.map((img, index) => (
            <div key={`${img.image_url}-${index}`} className={styles.preview}>
              <img src={resolveUploadUrl(img.image_url)} alt="" />
              <div className={styles.previewActions}>
                <button type="button" onClick={() => setPrimary(index)}>
                  {img.is_primary ? "Primary" : "Set Primary"}
                </button>
                <button type="button" onClick={() => removeImage(index)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ImageUploader;
