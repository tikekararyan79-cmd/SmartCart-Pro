export async function shareProduct(product) {
  const url = `${window.location.origin}/products/${product.slug}`;
  const shareData = {
    title: product.name,
    text: `Check out ${product.name} on SmartCart Pro`,
    url,
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return { success: true };
    } catch (error) {
      if (error.name !== "AbortError") {
        return { success: false, message: error.message };
      }
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    return { success: true, message: "Link copied to clipboard" };
  } catch {
    return { success: false, message: "Unable to share product" };
  }
}

export default shareProduct;
