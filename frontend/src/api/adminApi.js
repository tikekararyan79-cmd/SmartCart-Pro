import axiosClient from "./axiosClient.js";

const BASE = "/admin";
const API_HOST = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1"
).replace(/\/api\/v1$/, "");

export const resolveUploadUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `${API_HOST}${url}`;
};

export const adminApi = {
  getDashboard: () => axiosClient.get(`${BASE}/dashboard`),
  search: (q) => axiosClient.get(`${BASE}/search`, { params: { q } }),

  exportOrders: () =>
    axiosClient.get(`${BASE}/export/orders`, { responseType: "blob" }),
  exportUsers: () =>
    axiosClient.get(`${BASE}/export/users`, { responseType: "blob" }),
  exportContact: () =>
    axiosClient.get(`${BASE}/export/contact-inquiries`, { responseType: "blob" }),

  uploadFiles: (files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    return axiosClient.post(`${BASE}/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  getProducts: (params) => axiosClient.get(`${BASE}/products`, { params }),
  getProduct: (id) => axiosClient.get(`${BASE}/products/${id}`),
  createProduct: (data) => axiosClient.post(`${BASE}/products`, data),
  updateProduct: (id, data) => axiosClient.put(`${BASE}/products/${id}`, data),
  setProductStatus: (id, isActive) =>
    axiosClient.patch(`${BASE}/products/${id}/status`, { is_active: isActive }),
  updateStock: (id, data) => axiosClient.patch(`${BASE}/products/${id}/stock`, data),
  getStockHistory: (id) => axiosClient.get(`${BASE}/products/${id}/stock-history`),
  getInventory: () => axiosClient.get(`${BASE}/products/inventory`),

  getCategories: () => axiosClient.get(`${BASE}/categories`),
  createCategory: (data) => axiosClient.post(`${BASE}/categories`, data),
  updateCategory: (id, data) => axiosClient.put(`${BASE}/categories/${id}`, data),
  setCategoryStatus: (id, isActive) =>
    axiosClient.patch(`${BASE}/categories/${id}/status`, { is_active: isActive }),

  getBrands: () => axiosClient.get(`${BASE}/brands`),
  createBrand: (data) => axiosClient.post(`${BASE}/brands`, data),
  updateBrand: (id, data) => axiosClient.put(`${BASE}/brands/${id}`, data),
  setBrandStatus: (id, isActive) =>
    axiosClient.patch(`${BASE}/brands/${id}/status`, { is_active: isActive }),

  getOrders: (params) => axiosClient.get(`${BASE}/orders`, { params }),
  getOrder: (id) => axiosClient.get(`${BASE}/orders/${id}`),
  updateOrderStatus: (id, status) =>
    axiosClient.patch(`${BASE}/orders/${id}/status`, { status }),

  getCoupons: () => axiosClient.get(`${BASE}/coupons`),
  createCoupon: (data) => axiosClient.post(`${BASE}/coupons`, data),
  updateCoupon: (id, data) => axiosClient.put(`${BASE}/coupons/${id}`, data),
  setCouponStatus: (id, isActive) =>
    axiosClient.patch(`${BASE}/coupons/${id}/status`, { is_active: isActive }),

  getUsers: (params) => axiosClient.get(`${BASE}/users`, { params }),
  getUser: (id) => axiosClient.get(`${BASE}/users/${id}`),
  blockUser: (id, isBlocked) =>
    axiosClient.patch(`${BASE}/users/${id}/block`, { is_blocked: isBlocked }),

  getReviews: (params) => axiosClient.get(`${BASE}/reviews`, { params }),
  setReviewVisibility: (id, isVisible) =>
    axiosClient.patch(`${BASE}/reviews/${id}/visibility`, { is_visible: isVisible }),
  deleteReview: (id) => axiosClient.delete(`${BASE}/reviews/${id}`),

  getInquiries: (params) => axiosClient.get(`${BASE}/contact-inquiries`, { params }),
  getInquiry: (id) => axiosClient.get(`${BASE}/contact-inquiries/${id}`),
  updateInquiryStatus: (id, status) =>
    axiosClient.patch(`${BASE}/contact-inquiries/${id}/status`, { status }),
};

export const downloadBlob = (response, fallbackName) => {
  const disposition = response.headers["content-disposition"];
  const filename = disposition?.match(/filename=(.+)/)?.[1] || fallbackName;
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export default adminApi;
