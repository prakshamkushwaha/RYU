import axios from "axios";
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000" });
api.interceptors.request.use(config => {
 const token = localStorage.getItem("ryu_token");
 if (token) config.headers.Authorization = `Bearer ${token}`;
 return config;
});
export function getErrorMessage(error: unknown, fallback = "Something went wrong") {
 if (axios.isAxiosError(error)) {
  const detail = error.response?.data?.detail;
  return typeof detail === "string" ? detail : error.message || fallback;
 }
 return error instanceof Error ? error.message : fallback;
}
export default api;