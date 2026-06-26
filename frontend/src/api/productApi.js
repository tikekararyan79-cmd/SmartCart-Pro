import axiosClient from "./axiosClient.js";

const PRODUCTS_BASE = "/products";

export const productApi = {
  getAll: (params) => axiosClient.get(`${PRODUCTS_BASE}/`, { params }),
  getBySlug: (slug) => axiosClient.get(`${PRODUCTS_BASE}/${slug}`),
  getFeatured: (limit = 12) => axiosClient.get(`${PRODUCTS_BASE}/featured`, { params: { limit } }),
  getDeals: (limit = 12) => axiosClient.get(`${PRODUCTS_BASE}/deals`, { params: { limit } }),
  getTrending: (limit = 12) => axiosClient.get(`${PRODUCTS_BASE}/trending`, { params: { limit } }),
  getNewArrivals: (limit = 12) => axiosClient.get(`${PRODUCTS_BASE}/new-arrivals`, { params: { limit } }),
  getBestSellers: (limit = 12) => axiosClient.get(`${PRODUCTS_BASE}/best-sellers`, { params: { limit } }),
  getRecommended: (slug, limit = 8) =>
    axiosClient.get(`${PRODUCTS_BASE}/recommended`, { params: { slug, limit } }),
};

export default productApi;
