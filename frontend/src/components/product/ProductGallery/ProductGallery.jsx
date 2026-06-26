import { useState } from "react";
import styles from "./ProductGallery.module.css";

function ProductGallery({ images = [] }) {
  const displayImages =
    images.length > 0
      ? images
      : [{ image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800" }];

  const [activeIndex, setActiveIndex] = useState(0);
  const active = displayImages[activeIndex] || displayImages[0];

  return (
    <div className={styles.gallery}>
      <div className={styles.mainImage}>
        <img src={active.image_url} alt={`Product view ${activeIndex + 1}`} />
      </div>
      {displayImages.length > 1 && (
        <div className={styles.thumbnails}>
          {displayImages.map((img, index) => (
            <button
              key={img.id || index}
              type="button"
              className={`${styles.thumb} ${index === activeIndex ? styles.active : ""}`}
              onClick={() => setActiveIndex(index)}
            >
              <img src={img.image_url} alt={`Thumbnail ${index + 1}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductGallery;
