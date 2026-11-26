import axios from "axios";
import { API_URL } from "./config";

export const api = axios.create({ baseURL: API_URL, timeout: 20000 });

let token = null;
let aoExpirar = null;

export function definirToken(t) {
  token = t;
}
export function aoSessaoExpirar(fn) {
  aoExpirar = fn;
}

api.interceptors.request.use((config) => {
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || "";
    if (err.response?.status === 401 && !url.includes("/api/auth") && aoExpirar) {
      aoExpirar();
    }
    return Promise.reject(err);
  }
);