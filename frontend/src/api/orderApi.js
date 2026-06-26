import axiosClient from "./axiosClient.js";

const ORDERS_BASE = "/orders";

export const orderApi = {
  getAll: (params) => axiosClient.get(ORDERS_BASE, { params }),
  getById: (orderId) => axiosClient.get(`${ORDERS_BASE}/${orderId}`),
  cancel: (orderId) => axiosClient.post(`${ORDERS_BASE}/${orderId}/cancel`),
  getInvoice: (orderId) => axiosClient.get(`${ORDERS_BASE}/${orderId}/invoice`),
};

export default orderApi;
