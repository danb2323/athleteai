import axiosClient from "./axiosClient";

export const supportApi = {
  listTickets: (params) => axiosClient.get("/support/tickets", { params }),
  getTicket: (id) => axiosClient.get(`/support/tickets/${id}`),
  createTicket: (payload) => axiosClient.post("/support/tickets", payload),
  reply: (id, message) => axiosClient.post(`/support/tickets/${id}/messages`, { message }),
  updateTicket: (id, payload) => axiosClient.patch(`/support/tickets/${id}`, payload),
  closeTicket: (id) => axiosClient.patch(`/support/tickets/${id}/close`),
};
