import api from "./api";
import { downloadBlob, extensionFor } from "./download";

export function sendContactMessage(message) {
  return api.post("/contact-messages", message).then((response) => response.data);
}

export function getContactMessages() {
  return api.get("/contact-messages").then((response) => response.data);
}

export function updateContactMessageStatus(id, status) {
  return api.patch(`/contact-messages/${id}/status`, { status }).then((response) => response.data);
}

export function deleteContactMessage(id) {
  return api.delete(`/contact-messages/${id}`);
}

export function exportContactMessages(format) {
  return api
    .get("/contact-messages/export", { params: { format }, responseType: "blob" })
    .then((response) => downloadBlob(response.data, `mensagens-de-contacto.${extensionFor(format)}`));
}
