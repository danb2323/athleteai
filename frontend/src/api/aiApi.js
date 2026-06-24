import axiosClient from "./axiosClient";

export const aiApi = {
  listConversations: () => axiosClient.get("/ai/conversations"),
  getConversation: (id) => axiosClient.get(`/ai/conversations/${id}`),
  send: (payload) => axiosClient.post("/ai/chat", payload),
  deleteConversation: (id) => axiosClient.delete(`/ai/conversations/${id}`),
};
