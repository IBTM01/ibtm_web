import api from "./api";
import { downloadBlob, extensionFor } from "./download";

export function sendSupportRequest(request) {
  return api.post("/support-requests", request).then((response) => response.data);
}

export function getSupportRequests() {
  return api.get("/support-requests").then((response) => response.data);
}

export function updateSupportRequestStatus(id, status) {
  return api.patch(`/support-requests/${id}/status`, { status }).then((response) => response.data);
}

export function deleteSupportRequest(id) {
  return api.delete(`/support-requests/${id}`);
}

export function exportSupportRequests(format) {
  return api
    .get("/support-requests/export", { params: { format }, responseType: "blob" })
    .then((response) => downloadBlob(response.data, `pedidos-de-suporte.${extensionFor(format)}`));
}
