import axiosClient from "./axiosClient";

export const matchApi = {
  list: (params) => axiosClient.get("/matches", { params }),
  get: (id) => axiosClient.get(`/matches/${id}`),
  create: (payload) => axiosClient.post("/matches", payload),
  update: (id, payload) => axiosClient.patch(`/matches/${id}`, payload),
  remove: (id) => axiosClient.delete(`/matches/${id}`),
};

export const statsApi = {
  summary: (params) => axiosClient.get("/stats/summary", { params }),
  monthly: (params) => axiosClient.get("/stats/monthly", { params }),
};

export const analyticsApi = {
  trends: (params) => axiosClient.get("/analytics/trends", { params }),
  chart: (params) => axiosClient.get("/analytics/chart", { params }),
  team: () => axiosClient.get("/analytics/team"),
  compare: (athleteIds) => axiosClient.post("/analytics/compare", { athleteIds }),
  exportReport: (athleteId) => axiosClient.post("/analytics/report", { athleteId }),
};
