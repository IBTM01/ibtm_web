import { useTranslation } from "react-i18next";
import useReveal, { revealClass } from "../hooks/useReveal";
import { NumberedCard } from "./cards/NumberedCard";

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
          <NumberedCard key={objective.key} index={index} title={objective.title} text={objective.text} />
        ))}
      </div>
    </section>
  );
}
