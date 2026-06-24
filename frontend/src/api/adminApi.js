import axiosClient from "./axiosClient";

export const adminApi = {
  overview: () => axiosClient.get("/admin/overview"),
  updateUserRole: (id, role) => axiosClient.patch(`/admin/users/${id}/role`, { role }),
  setUserActive: (id, isActive) => axiosClient.patch(`/admin/users/${id}/status`, { isActive }),
  deleteUser: (id) => axiosClient.delete(`/admin/users/${id}`),
  allTickets: (params) => axiosClient.get("/admin/support/tickets", { params }),
};
