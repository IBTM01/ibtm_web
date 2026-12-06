import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useReveal, { revealClass } from "../hooks/useReveal";
import { getValuesContent } from "../api/values";
import { useLocalized } from "../i18n/localized";
import valuesBackground from "../assets/grow.jpg";

const DEFAULT_CONTENT = {
  visionText:
    "Ser a referência em soluções tecnológicas para o sector financeiro em Moçambique e " +
    "além, liderando pela inovação, excelência e compromisso com os resultados dos nossos " +
    "clientes, aumentando a produtividade, segurança e eficiência.",
  missionText:
    "Fornecer soluções tecnológicas robustas e inovadoras e personalizadas para o sector " +
    "financeiro, com foco na implementação e suporte ao T24, promovendo a eficiência, " +
    "segurança e crescimento sustentável dos nossos clientes.",
  words: [
    { id: "d1", word: "Adaptabilidade" },
    { id: "d2", word: "Colaboração" },
    { id: "d3", word: "Comprometimento" },
    { id: "d4", word: "Excelência" },
    { id: "d5", word: "Inovação" },
    { id: "d6", word: "Profissionalismo" },
  ],
};

export default function Values() {
  const { t } = useTranslation();
  const L = useLocalized();
  const [visionRef, visionVisible] = useReveal();
  const [missionRef, missionVisible] = useReveal();
  const [content, setContent] = useState(DEFAULT_CONTENT);

  useEffect(() => {
    getValuesContent()
      .then((data) => setContent(data))
      .catch(() => {
      });
  }, []);

  const words = content.words.map((item) => L(item, "word"));

  return (
    <section className="ibtm-values" id="valores" style={{ backgroundImage: `url(${valuesBackground})` }}>
      <div className="ibtm-values-overlay" aria-hidden="true" />
      <div className="ibtm-values-glow" aria-hidden="true" />

      <div className="ibtm-values-marquee">
        <div className="ibtm-values-track">
          {[...words, ...words].map((word, index) => (
            <span className="ibtm-values-item" key={`${word}-${index}`}>
              <span className="ibtm-values-word">{word}</span>
              <span className="ibtm-values-sep" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      <div className="ibtm-values-body">
        <div ref={visionRef} className={revealClass("ibtm-values-block", visionVisible)}>
          <h3 className="ibtm-values-title">{t("values.vision")}</h3>
          <p>{L(content, "visionText")}</p>
        </div>

        <div ref={missionRef} className={revealClass("ibtm-values-block", missionVisible)}>
          <h3 className="ibtm-values-title">{t("values.mission")}</h3>
          <p>{L(content, "missionText")}</p>
        </div>
      </div>
    </section>
  );
}
