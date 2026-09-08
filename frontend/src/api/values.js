import api from "./api";

export function getValuesContent() {
  return api.get("/values").then((response) => response.data);
}

export function updateValuesContent(content) {
  return api.put("/values", content).then((response) => response.data);
}
