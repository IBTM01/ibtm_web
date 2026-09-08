import axios from "axios";

// Instância central do axios — todos os pedidos ao backend passam
// por aqui. O interceptor acrescenta o token de sessão (guardado em
// localStorage após o login) a todos os pedidos, sempre que existir
// um — os endpoints públicos do site simplesmente ignoram o
// cabeçalho quando não precisam dele.
//
// O endereço do backend vem de VITE_API_URL (definida no ambiente
// de build/deployment) — em desenvolvimento local, sem essa
// variável definida, cai sempre para localhost:8090.
export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8090";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ibtm_admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
