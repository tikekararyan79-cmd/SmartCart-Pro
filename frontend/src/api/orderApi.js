import axiosClient from "./axiosClient.js";

const ORDERS_BASE = "/orders";

export const orderApi = {
  getAll: (status) =>
    axiosClient.get(`${ORDERS_BASE}/`, {
      params: status ? { status } : undefined,
    }),
  getById: (orderId) => axiosClient.get(`${ORDERS_BASE}/${orderId}`),
  cancel: (orderId) => axiosClient.post(`${ORDERS_BASE}/${orderId}/cancel`),
  getInvoice: (orderId) => axiosClient.get(`${ORDERS_BASE}/${orderId}/invoice`),
  buyAgain: (orderId) => axiosClient.post(`${ORDERS_BASE}/${orderId}/buy-again`),
};

export default orderApi;
