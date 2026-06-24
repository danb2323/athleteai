import axiosClient from "./axiosClient";

export const authApi = {
  register: (payload) => axiosClient.post("/auth/register", payload),
  login: (payload) => axiosClient.post("/auth/login", payload),
  logout: () => axiosClient.post("/auth/logout"),
  refresh: () => axiosClient.post("/auth/refresh"),
  forgotPassword: (email) => axiosClient.post("/auth/forgot-password", { email }),
  resetPassword: (payload) => axiosClient.post("/auth/reset-password", payload),
  me: () => axiosClient.get("/auth/me"),
};
