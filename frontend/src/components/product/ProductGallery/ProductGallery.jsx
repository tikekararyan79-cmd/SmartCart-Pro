import { useState } from "react";
import ProductImage from "../../common/ProductImage/ProductImage.jsx";
import styles from "./ProductGallery.module.css";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800";

function ProductGallery({ images = [] }) {
  const displayImages =
    images.length > 0
      ? images
      : [{ image_url: FALLBACK_IMAGE }];

  const [activeIndex, setActiveIndex] = useState(0);
  const active = displayImages[activeIndex] || displayImages[0];

  return (
    <div className={styles.gallery}>
      <div className={styles.mainImage}>
        <ProductImage
          src={active.image_url}
          alt={`Product view ${activeIndex + 1}`}
          fallback={FALLBACK_IMAGE}
          loading="eager"
        />
      </div>
      {displayImages.length > 1 && (
        <div className={styles.thumbnails}>
          {displayImages.map((img, index) => (
            <button
              key={img.id || index}
              type="button"
              className={`${styles.thumb} ${index === activeIndex ? styles.active : ""}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`View image ${index + 1}`}
            >
              <ProductImage
                src={img.image_url}
                alt={`Thumbnail ${index + 1}`}
                fallback={FALLBACK_IMAGE}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductGallery;
