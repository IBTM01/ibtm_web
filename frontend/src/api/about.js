import api from "./api";

// Funções da secção "Sobre Nós" — usadas tanto pela Administração
// (ler + gravar) como pelo site público (só ler).
export function getAboutContent() {
  return api.get("/about").then((response) => response.data);
}

export function updateAboutContent(content) {
  return api.put("/about", content).then((response) => response.data);
}
