import axiosClient from "./axiosClient.js";

const WISHLIST_BASE = "/wishlist";

export const wishlistApi = {
  getAll: () => axiosClient.get(`${WISHLIST_BASE}/`),
  add: (productId) =>
    axiosClient.post(`${WISHLIST_BASE}/`, { product_id: productId }),
  remove: (itemId) => axiosClient.delete(`${WISHLIST_BASE}/${itemId}`),
  moveToCart: (itemId) =>
    axiosClient.post(`${WISHLIST_BASE}/move-to-cart`, { item_id: itemId }),
};

export default wishlistApi;
