import { useTranslation } from "react-i18next";
import useReveal, { revealClass } from "../hooks/useReveal";

// Os 3 resumos da homepage antiga ("Porquê escolher IBTM?", "Soluções
// sob medida do seu negócio", "Casos de sucesso!") — condensados,
// sem repetir o que já é dito noutras secções (a versão detalhada de
// cada um destes três vem mais à frente, cada um na sua própria
// secção da página).
const OBJECTIVE_KEYS = ["o1", "o2", "o3"];

export default function Objectives() {
  const { t } = useTranslation();
  const [headRef, headVisible] = useReveal();
  const [gridRef, gridVisible] = useReveal();

  const objectives = OBJECTIVE_KEYS.map((key) => ({
    key,
    title: t(`objectives.items.${key}.title`),
    text: t(`objectives.items.${key}.text`),
  }));

  return (
    <section className="ibtm-objectives" id="objectivos">
      <div ref={headRef} className={revealClass("ibtm-objectives-head", headVisible)}>
        <p className="ibtm-section-eyebrow">{t("objectives.eyebrow")}</p>
        <h2 className="ibtm-section-title">{t("objectives.title")}</h2>
      </div>

      <div ref={gridRef} className={revealClass("ibtm-objectives-grid", gridVisible)}>
        {objectives.map((objective, index) => (
          <div key={objective.key} className="ibtm-objective-card">
            <span className="ibtm-objective-index">{String(index + 1).padStart(2, "0")}</span>
            <h3>{objective.title}</h3>
            <p>{objective.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
