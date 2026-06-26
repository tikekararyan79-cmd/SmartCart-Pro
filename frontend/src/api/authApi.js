import axios from "axios";
import axiosClient from "./axiosClient.js";
import { STORAGE_KEYS } from "../utils/constants.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";
const AUTH_BASE = "/auth";

export const authApi = {
  register: (data) => axiosClient.post(`${AUTH_BASE}/register`, data),
  login: (data) => axiosClient.post(`${AUTH_BASE}/login`, data),
  logout: () => axiosClient.post(`${AUTH_BASE}/logout`),
  forgotPassword: (email) => axiosClient.post(`${AUTH_BASE}/forgot-password`, { email }),
  resetPassword: (data) => axiosClient.post(`${AUTH_BASE}/reset-password`, data),
  refreshToken: (refreshToken) =>
    axios.post(
      `${API_BASE_URL}${AUTH_BASE}/refresh-token`,
      {},
      {
        headers: {
          Authorization: `Bearer ${refreshToken || localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)}`,
          "Content-Type": "application/json",
        },
      }
    ),
};

export default authApi;
