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
