import api from "./api";

export function getPageBlocks() {
  return api.get("/page-blocks").then((response) => response.data);
}

export function createPageBlock(block) {
  return api.post("/page-blocks", block).then((response) => response.data);
}

export function updatePageBlock(id, block) {
  return api.put(`/page-blocks/${id}`, block).then((response) => response.data);
}

export function deletePageBlock(id) {
  return api.delete(`/page-blocks/${id}`);
}

export function reorderPageBlocks(orderedIds) {
  return api.patch("/page-blocks/reorder", orderedIds).then((response) => response.data);
}
