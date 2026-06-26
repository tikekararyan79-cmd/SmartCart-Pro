import axiosClient from "./axiosClient.js";

const BASE = "/categories";

export const categoryApi = {
  getAll: () => axiosClient.get(`${BASE}/`),
  getBySlug: (slug, params) => axiosClient.get(`${BASE}/${slug}`, { params }),
};

export default categoryApi;
