import axiosClient from "./axiosClient.js";

const BASE = "/brands";

export const brandApi = {
  getAll: () => axiosClient.get(`${BASE}/`),
  getBySlug: (slug, params) => axiosClient.get(`${BASE}/${slug}`, { params }),
};

export default brandApi;
