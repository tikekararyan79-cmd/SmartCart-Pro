const STORAGE_KEY = "smartcart_recently_viewed";
const MAX_ITEMS = 20;

export function getLocalRecentlyViewed() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addLocalRecentlyViewed(product) {
  if (!product?.id) return;
  const items = getLocalRecentlyViewed().filter((item) => item.id !== product.id);
  items.unshift({
    id: product.id,
    slug: product.slug,
    name: product.name,
    image_url: product.image_url,
    price: product.price,
    viewed_at: new Date().toISOString(),
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
}

export function getLocalRecentlyViewedIds() {
  return getLocalRecentlyViewed().map((item) => item.id);
}

export function clearLocalRecentlyViewed() {
  localStorage.removeItem(STORAGE_KEY);
}
