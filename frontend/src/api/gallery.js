import api from "./api";

export function getGalleryItems() {
  return api.get("/gallery").then((response) => response.data);
}

export function createGalleryItem(item) {
  return api.post("/gallery", item).then((response) => response.data);
}

export function updateGalleryItem(id, item) {
  return api.put(`/gallery/${id}`, item).then((response) => response.data);
}

export function deleteGalleryItem(id) {
  return api.delete(`/gallery/${id}`);
}
