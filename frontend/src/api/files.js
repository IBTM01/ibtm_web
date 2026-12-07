import api from "./api";

export const MAX_FILE_SIZE = 20 * 1024 * 1024;

const BLOCKED_EXTENSIONS = [
  "jpg", "jpeg", "png", "gif", "webp", "bmp", "svg", "tif", "tiff", "ico", "heic", "heif", "avif",
  "mp4", "mov", "avi", "mkv", "webm", "wmv", "flv", "m4v", "mpg", "mpeg", "3gp", "ogv",
];

export function validateDocument(file) {
  const extension = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "";
  if (file.type.startsWith("image/") || file.type.startsWith("video/") || BLOCKED_EXTENSIONS.includes(extension)) {
    return "Não são permitidas imagens nem vídeos.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return "O ficheiro excede o limite de 20 MB.";
  }
  return null;
}

export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getFiles() {
  return api.get("/files").then((response) => response.data);
}

export function uploadDocument(file) {
  const formData = new FormData();
  formData.append("file", file);

  return api
    .post("/files/upload", formData, { headers: { "Content-Type": "multipart/form-data" } })
    .then((response) => response.data);
}

export function createFile(item) {
  return api.post("/files", item).then((response) => response.data);
}

export function updateFile(id, item) {
  return api.put(`/files/${id}`, item).then((response) => response.data);
}

export function deleteFile(id) {
  return api.delete(`/files/${id}`);
}

export function fileDownloadUrl(id) {
  return `${api.defaults.baseURL}/files/${id}/download`;
}