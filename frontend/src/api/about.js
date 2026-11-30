import api from "./api";

export function getAboutContent() {
  return api.get("/about").then((response) => response.data);
}

export function updateAboutContent(content) {
  return api.put("/about", content).then((response) => response.data);
}
