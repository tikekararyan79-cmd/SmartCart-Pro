import axiosClient from "./axiosClient.js";

const BASE = "/reviews";

export const reviewApi = {
  getByProduct: (productId, params) =>
    axiosClient.get(`${BASE}/product/${productId}`, { params }),
  create: (productId, data) =>
    axiosClient.post(`${BASE}/product/${productId}`, data),
  getEligibility: (productId) =>
    axiosClient.get(`${BASE}/product/${productId}/eligibility`),
};

export default reviewApi;
