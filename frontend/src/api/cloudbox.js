import api, { API_BASE_URL } from "./api";
import { TOKEN_KEY, ACTIVITY_EVENT } from "./session";

export const MAX_FILE_BYTES = 500 * 1024 ** 3;

export function errorMessage(error, fallback = "Falhou") {
  return error?.response?.data?.error || error?.message || fallback;
}

export function absUrl(path) {
  return `${API_BASE_URL}${path}`;
}

const get = (url, params) => api.get(`/cloudbox${url}`, { params }).then((r) => r.data);

export const listFiles = (params) => get("/files", params);
export const listTexts = (params) => get("/texts", params);
export const listFolders = () => get("/folders");
export const getStats = () => get("/stats");

export const patchItem = (resource, id, body) => api.patch(`/cloudbox/${resource}/${id}`, body).then((r) => r.data);
export const deleteItem = (resource, id, permanent) =>
  api.delete(`/cloudbox/${resource}/${id}`, { params: permanent ? { permanent: 1 } : undefined }).then((r) => r.data);

export const createText = (title, content) => api.post("/cloudbox/texts", { title, content }).then((r) => r.data);
export const emptyTrash = () => api.delete("/cloudbox/trash").then((r) => r.data);

export const createFolder = (name) => api.post("/cloudbox/folders", { name }).then((r) => r.data);
export const renameFolder = (id, name) => api.patch(`/cloudbox/folders/${id}`, { name }).then((r) => r.data);
export const deleteFolder = (id) => api.delete(`/cloudbox/folders/${id}`).then((r) => r.data);

export function downloadLink(id) {
  return get(`/files/${id}/link`).then((data) => absUrl(data.url));
}

/** Envia o ficheiro como corpo do pedido (sem multipart), com progresso e cancelamento. */
export function uploadFile(file, folderId, onProgress) {
  const xhr = new XMLHttpRequest();

  const promise = new Promise((resolve, reject) => {
    const query = new URLSearchParams({ name: file.name, type: file.type || "application/octet-stream" });
    if (folderId) query.set("folderId", folderId);

    xhr.open("POST", `${API_BASE_URL}/api/cloudbox/files/upload?${query}`);
    xhr.setRequestHeader("Authorization", `Bearer ${localStorage.getItem(TOKEN_KEY) || ""}`);
    xhr.setRequestHeader("Content-Type", "application/octet-stream");

    xhr.upload.onprogress = (event) => {
      // um envio em curso conta como actividade
      window.dispatchEvent(new Event(ACTIVITY_EVENT));
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      let message = "Falhou";
      try {
        message = JSON.parse(xhr.responseText).error || message;
      } catch {
        // resposta sem JSON
      }
      reject(new Error(message));
    };
    xhr.onerror = () => reject(new Error("Falha na ligação"));
    xhr.onabort = () => reject(Object.assign(new Error("Cancelado"), { aborted: true }));

    xhr.send(file);
  });

  return { promise, abort: () => xhr.abort() };
}
