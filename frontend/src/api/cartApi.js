import axiosClient from "./axiosClient.js";

const CART_BASE = "/cart";

export const cartApi = {
  getCart: (couponCode) =>
    axiosClient.get(`${CART_BASE}/`, {
      params: couponCode ? { coupon_code: couponCode } : undefined,
    }),
  addItem: (productId, quantity = 1) =>
    axiosClient.post(`${CART_BASE}/`, { product_id: productId, quantity }),
  updateItem: (itemId, quantity) =>
    axiosClient.put(`${CART_BASE}/${itemId}`, { quantity }),
  removeItem: (itemId) => axiosClient.delete(`${CART_BASE}/${itemId}`),
  applyCoupon: (code) =>
    axiosClient.post(`${CART_BASE}/apply-coupon`, { code }),
};

export default cartApi;
