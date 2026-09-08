import api from "./api";

const TOKEN_KEY = "ibtm_admin_token";

export function login(loginCode, password) {
  return api.post("/auth/login", { loginCode, password }).then((response) => {
    localStorage.setItem(TOKEN_KEY, response.data.token);
    return response.data.user;
  });
}

export function getCurrentUser() {
  return api.get("/auth/me").then((response) => response.data);
}

export function changePassword(newPassword) {
  return api.post("/auth/change-password", { newPassword }).then((response) => response.data);
}

export function logout() {
  return api.post("/auth/logout").finally(() => {
    localStorage.removeItem(TOKEN_KEY);
  });
}

export function getSessions() {
  return api.get("/auth/sessions").then((response) => response.data);
}

export function revokeSession(id) {
  return api.delete(`/auth/sessions/${id}`);
}

export function hasStoredToken() {
  return Boolean(localStorage.getItem(TOKEN_KEY));
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}
