import axiosClient from "./axiosClient.js";

const BASE = "/contact";

export const contactApi = {
  getCategories: () => axiosClient.get(`${BASE}/categories`),
  submit: (data) => axiosClient.post(BASE, data),
};

export default contactApi;
