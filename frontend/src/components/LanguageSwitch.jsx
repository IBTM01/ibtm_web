import { useTranslation } from "react-i18next";

export default function LanguageSwitch({ className }) {
  const { i18n } = useTranslation();
  const language = i18n.language;

  return (
    <div
      className={className ? `ibtm-lang-switch ${className}` : "ibtm-lang-switch"}
      role="radiogroup"
      aria-label="PT / EN"
    >
      <button
        type="button"
        className={language === "pt" ? "ibtm-lang-option ibtm-active" : "ibtm-lang-option"}
        onClick={() => i18n.changeLanguage("pt")}
      >
        PT
      </button>

      <button
        type="button"
        className={language === "en" ? "ibtm-lang-option ibtm-active" : "ibtm-lang-option"}
        onClick={() => i18n.changeLanguage("en")}
      >
        EN
      </button>
    </div>
  );
}
