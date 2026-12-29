import axios from "axios";
import { TOKEN_KEY, EXPIRED_EVENT, clearSession } from "./session";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8090";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  const { response, config } = error;
  const token = localStorage.getItem(TOKEN_KEY);

  if (response?.status === 401 && token && config.headers.Authorization === `Bearer ${token}`) {
    if (config.url === "/auth/me") {
      clearSession();
      window.dispatchEvent(new Event(EXPIRED_EVENT));
    } else if (!config.url.startsWith("/auth/")) {
      // um 401 também pode ser falta de permissão: confirma se a sessão ainda existe
      api.get("/auth/me").catch(() => {});
    }
  }
  return Promise.reject(error);
});

export default api;
