import axiosClient from "./axiosClient.js";

const BASE = "/search";

export const searchApi = {
  search: (params) => axiosClient.get(`${BASE}/`, { params }),
  suggestions: (q) => axiosClient.get(`${BASE}/suggestions`, { params: { q } }),
  getPopular: (limit = 8) => axiosClient.get(`${BASE}/popular`, { params: { limit } }),
  getTrending: (limit = 8) => axiosClient.get(`${BASE}/trending`, { params: { limit } }),
  getHistory: () => axiosClient.get(`${BASE}/history`),
  saveHistory: (query) => axiosClient.post(`${BASE}/history`, { query }),
  getNoResults: (q, limit = 8) =>
    axiosClient.get(`${BASE}/no-results`, { params: { q, limit } }),
};

export default searchApi;
