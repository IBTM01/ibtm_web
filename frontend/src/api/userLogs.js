import api from "./api";
import { downloadBlob, extensionFor } from "./download";

export function getUserLogs(date, userId) {
  const params = { date };
  if (userId) params.userId = userId;
  return api.get("/user-logs", { params }).then((response) => response.data);
}

export function exportUserLogs(date, userId, format) {
  const params = { date, format };
  if (userId) params.userId = userId;
  return api
    .get("/user-logs/export", { params, responseType: "blob" })
    .then((response) => downloadBlob(response.data, `logs-${date}.${extensionFor(format)}`));
}
