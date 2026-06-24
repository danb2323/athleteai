import axios from "axios";

// Single Axios instance for the whole app. `withCredentials` lets the
// browser send/receive the httpOnly refresh-token cookie automatically.
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

// Attaches the in-memory access token to every outgoing request.
let accessToken = null;
export const setAccessToken = (token) => {
  accessToken = token;
};

axiosClient.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// On a 401 (expired access token), silently try the refresh endpoint once
// and retry the original request — gives the user a seamless session
// instead of being bounced to /login every 15 minutes.
let refreshPromise = null;

axiosClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { response, config } = error;
    if (response?.status === 401 && !config._retried) {
      config._retried = true;
      try {
        if (!refreshPromise) {
          refreshPromise = axiosClient.post("/auth/refresh").finally(() => {
            refreshPromise = null;
          });
        }
        const { data } = await refreshPromise;
        setAccessToken(data.data.accessToken);
        config.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return axiosClient(config);
      } catch {
        setAccessToken(null);
        window.dispatchEvent(new CustomEvent("auth:logout"));
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
