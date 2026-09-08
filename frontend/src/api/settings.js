import api from "./api";

export function getSiteSettings() {
  return api.get("/settings").then((response) => response.data);
}

export function updateSiteSettings(settings) {
  return api.put("/settings", settings).then((response) => response.data);
}

export function trackVisit() {
  return api.post("/settings/track-visit").catch(() => {
    // Nunca deve impedir a página de carregar — se falhar, esquece.
  });
}
