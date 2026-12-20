import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? "/api/v1" : "http://localhost:8000/api/v1"),
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getErrorMessage = (error, fallback = "Something went wrong") => {
  return error?.response?.data?.message || error?.message || fallback;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const isAuthCheck =
      url.includes("/auth/me") ||
      url.includes("/auth/login") ||
      url.includes("/auth/register");
    if (error.response?.status === 401 && !isAuthCheck) {
      if (!window.location.pathname.startsWith("/enquire")) {
        const publicPaths = ["/login", "/register"];
        if (!publicPaths.includes(window.location.pathname)) {
          window.location.assign("/login");
        }
      }
    }
    return Promise.reject(error);
  },
);

export default api;
