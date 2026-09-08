import api from "./api";

export function getContactContent() {
  return api.get("/contact-content").then((response) => response.data);
}

export function updateContactContent(content) {
  return api.put("/contact-content", content).then((response) => response.data);
}
