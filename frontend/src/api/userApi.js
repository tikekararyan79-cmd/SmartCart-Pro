import axiosClient from "./axiosClient.js";

const USERS_BASE = "/users";

export const userApi = {
  getProfile: () => axiosClient.get(`${USERS_BASE}/profile`),
  updateProfile: (data) => axiosClient.put(`${USERS_BASE}/profile`, data),
  getAddresses: () => axiosClient.get(`${USERS_BASE}/addresses`),
  createAddress: (data) => axiosClient.post(`${USERS_BASE}/addresses`, data),
  updateAddress: (id, data) => axiosClient.put(`${USERS_BASE}/addresses/${id}`, data),
  deleteAddress: (id) => axiosClient.delete(`${USERS_BASE}/addresses/${id}`),
  getRecentlyViewed: () => axiosClient.get(`${USERS_BASE}/recently-viewed`),
};

export default userApi;
