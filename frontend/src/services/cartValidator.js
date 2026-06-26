export function validateCartItem(product, quantity) {
  if (!product) {
    return { valid: false, message: "Product not found" };
  }
  if (!product.stock || product.stock <= 0) {
    return { valid: false, message: "Product is out of stock" };
  }
  if (quantity > product.stock) {
    return {
      valid: false,
      message: `Only ${product.stock} items available`,
    };
  }
  if (quantity < 1) {
    return { valid: false, message: "Quantity must be at least 1" };
  }
  return { valid: true, message: "" };
}

export default validateCartItem;
