import api from "./api";

// Cada tipo de conteúdo vive num caminho diferente — o histórico é
// genérico (GET /api/revisions?type=X), mas restaurar tem de ir ao
// controller certo, porque só ele sabe reconstruir tudo bem
// (cartões, parágrafos, membros, etc.).
const RESTORE_PATHS = {
  about: "/about",
  values: "/values",
  services: "/services",
  team: "/team",
  contact: "/contact-content",
  settings: "/settings",
};

export function getRevisions(type) {
  return api.get("/revisions", { params: { type } }).then((response) => response.data);
}

export function restoreRevision(type, revisionId) {
  const basePath = RESTORE_PATHS[type];
  return api.post(`${basePath}/restore/${revisionId}`).then((response) => response.data);
}
