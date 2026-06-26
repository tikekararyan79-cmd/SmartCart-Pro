import axiosClient from "./axiosClient.js";

const BASE = "/recommendations";

export const recommendationApi = {
  getForYou: (params) => axiosClient.get(`${BASE}/for-you`, { params }),
  getSimilar: (slug, params) =>
    axiosClient.get(`${BASE}/similar`, { params: { slug, ...params } }),
  getBoughtTogether: (slug, params) =>
    axiosClient.get(`${BASE}/bought-together`, { params: { slug, ...params } }),
  getHome: () => axiosClient.get(`${BASE}/home`),
  getNoResults: (q, params) =>
    axiosClient.get(`${BASE}/no-results`, { params: { q, ...params } }),
};

export default recommendationApi;
