import axiosClient from "./axiosClient";

export const userApi = {
  updateProfile: (payload) => axiosClient.patch("/users/me/profile", payload),
  changePassword: (payload) => axiosClient.patch("/users/me/password", payload),
  list: (params) => axiosClient.get("/users", { params }),
  getById: (id) => axiosClient.get(`/users/${id}`),
};
