import { useTranslation } from "react-i18next";

/**
 * Devolve o texto no idioma activo para um conteúdo definido pelos administradores.
 *
 * Cada campo em português (ex.: "title") tem um campo irmão em inglês ("titleEn").
 * Se o site estiver em inglês e o campo inglês tiver texto, usa-se esse; caso contrário
 * (vazio / ainda não traduzido) usa-se o português, para nunca aparecer um espaço em branco.
 */
export function localize(item, field, language) {
  if (!item) return "";
  const isEnglish = typeof language === "string" && language.toLowerCase().startsWith("en");
  if (isEnglish) {
    const english = item[`${field}En`];
    if (typeof english === "string" && english.trim() !== "") return english;
  }
  return item[field];
}

export function useLocalized() {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;
  return (item, field) => localize(item, field, language);
}
