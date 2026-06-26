import axiosClient from "./axiosClient.js";

const BASE = "/assistant";

export const assistantApi = {
  getQuickReplies: () => axiosClient.get(`${BASE}/quick-replies`),
  sendMessage: (message) => axiosClient.post(`${BASE}/message`, { message }),
};

export default assistantApi;
