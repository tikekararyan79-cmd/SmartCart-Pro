import axiosClient from "./axiosClient.js";

const BASE = "/search";

export const searchApi = {
  search: (params) => axiosClient.get(`${BASE}/`, { params }),
  suggestions: (q) => axiosClient.get(`${BASE}/suggestions`, { params: { q } }),
};

export default searchApi;
