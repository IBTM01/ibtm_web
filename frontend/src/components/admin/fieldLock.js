import { useEffect, useState } from "react";

import api from "../../api/api";

const SAVED_EVENT = "ibtm-content-saved";
const IGNORED_URLS = ["/upload", "/auth", "/settings/track-visit", "/contact-messages", "/support-requests"];

let registered = false;

// Sempre que o backend confirma uma gravação, avisa os campos para voltarem a bloquear.
function registerSaveListener() {
  if (registered) return;
  registered = true;

  api.interceptors.response.use((response) => {
    const method = (response.config?.method || "").toLowerCase();
    const url = response.config?.url || "";
    const isWrite = method === "post" || method === "put" || method === "patch";
    if (isWrite && !IGNORED_URLS.some((ignored) => url.includes(ignored))) {
      window.dispatchEvent(new Event(SAVED_EVENT));
    }
    return response;
  });
}

export function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

/**
 * Um campo com conteúdo fica bloqueado até a pessoa carregar no lápis.
 * Campos vazios (conteúdo novo) ficam sempre editáveis. Depois de gravar, voltam a bloquear.
 */
export function useFieldLock(value) {
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    registerSaveListener();
    const relock = () => setEditing(false);
    window.addEventListener(SAVED_EVENT, relock);
    return () => window.removeEventListener(SAVED_EVENT, relock);
  }, []);

  return {
    locked: hasValue(value) && !editing,
    startEditing: () => setEditing(true),
  };
}
