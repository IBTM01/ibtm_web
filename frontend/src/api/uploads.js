import api, { API_BASE_URL } from "./api";

// Envia um ficheiro (foto, vídeo, imagem de cartão) para o backend
// e devolve o URL público para guardar (ex: no "imageUrl" de um
// cartão, ou no "mediaUrl" de um item da galeria).
export function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  return api
    .post("/uploads", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((response) => response.data.url);
}

// O backend serve os ficheiros enviados a partir de "/uploads/...",
// mas nesse endereço é relativo ao backend, não ao frontend — esta
// função monta o URL completo para usar num <img>. Usa o mesmo
// VITE_API_URL do resto dos pedidos (ver api.js).
export function resolveUploadUrl(url) {
  if (!url) return url;
  if (url.startsWith("http")) return url;
  return `${API_BASE_URL}${url}`;
}
