import api, { API_BASE_URL } from "./api";

export function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  return api
    .post("/uploads", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((response) => response.data.url);
}

export function resolveUploadUrl(url) {
  if (!url) return url;
  if (url.startsWith("http")) return url;
  return `${API_BASE_URL}${url}`;
}
