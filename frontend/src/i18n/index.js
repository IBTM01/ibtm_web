import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import pt from "./locales/pt.json";
import en from "./locales/en.json";

// Guarda a escolha de idioma no browser — assim, ao mudar de
// página (ou recarregar), o site continua no idioma escolhido em
// vez de voltar sempre a português.
const STORAGE_KEY = "ibtm_language";
const savedLanguage = localStorage.getItem(STORAGE_KEY);

i18n.use(initReactI18next).init({
  resources: {
    pt: { translation: pt },
    en: { translation: en },
  },
  lng: savedLanguage === "en" ? "en" : "pt",
  fallbackLng: "pt",
  interpolation: {
    escapeValue: false,
  },
});

i18n.on("languageChanged", (lng) => {
  localStorage.setItem(STORAGE_KEY, lng);
});

export default i18n;
