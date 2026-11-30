import api from "./api";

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
