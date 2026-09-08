import api from "./api";

export function usersExist() {
  return api.get("/users/exists").then((response) => response.data);
}

export function getUsers() {
  return api.get("/users").then((response) => response.data);
}

export function getUserRoles() {
  return api.get("/users/roles").then((response) => response.data);
}

export function createUser(user) {
  return api.post("/users", user).then((response) => response.data);
}

export function updateUser(id, user) {
  return api.put(`/users/${id}`, user).then((response) => response.data);
}

export function resetUserPassword(id) {
  return api.post(`/users/${id}/reset-password`).then((response) => response.data);
}

export function deleteUser(id) {
  return api.delete(`/users/${id}`);
}
