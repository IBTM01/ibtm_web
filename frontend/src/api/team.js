import api from "./api";

export function getTeamContent() {
  return api.get("/team").then((response) => response.data);
}

export function updateTeamContent(content) {
  return api.put("/team", content).then((response) => response.data);
}
