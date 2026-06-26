import { useState } from "react";
import styles from "./ProductImage.module.css";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600";

function ProductImage({
  src,
  alt = "",
  className = "",
  loading = "lazy",
  fallback = FALLBACK_IMAGE,
  ...props
}) {
  const [hasError, setHasError] = useState(false);
  const imageSrc = hasError || !src ? fallback : src;

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={`${styles.image} ${className}`.trim()}
      loading={loading}
      onError={() => setHasError(true)}
      {...props}
    />
  );
}

export default ProductImage;
