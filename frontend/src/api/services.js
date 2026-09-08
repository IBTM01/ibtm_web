import api from "./api";

export function getServicesContent() {
  return api.get("/services").then((response) => response.data);
}

export function updateServicesContent(content) {
  return api.put("/services", content).then((response) => response.data);
}
