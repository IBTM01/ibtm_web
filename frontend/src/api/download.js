// Dispara o download de um ficheiro que veio como "blob" de uma
// resposta do axios — usado pelas exportações (Mensagens de
// Contacto, Pedidos de Suporte). Não dá para usar um <a href=...>
// simples aqui, porque o pedido precisa de ir com o cabeçalho de
// sessão (Authorization), que só o axios acrescenta.
export function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

const EXTENSIONS = { csv: "csv", excel: "xlsx", word: "docx", pdf: "pdf" };

export function extensionFor(format) {
  return EXTENSIONS[format] || "csv";
}
