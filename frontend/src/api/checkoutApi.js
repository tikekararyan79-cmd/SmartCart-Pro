import axiosClient from "./axiosClient.js";

const CHECKOUT_BASE = "/checkout";

export const checkoutApi = {
  validate: (payload) => axiosClient.post(`${CHECKOUT_BASE}/validate`, payload),
  placeOrder: (payload) => axiosClient.post(`${CHECKOUT_BASE}/place-order`, payload),
};

export default checkoutApi;
