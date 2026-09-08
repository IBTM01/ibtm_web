import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useTranslation } from "react-i18next";

import useReveal, { revealClass } from "../hooks/useReveal";

/*
  Versão detalhada dos 3 resumos da secção Objectives — como já
  estava anotado lá ("a versão detalhada de cada um destes três vem
  mais à frente, cada um na sua própria secção da página").

  Timeline vertical com uma linha que preenche à medida que se
  percorre cada capítulo, inspirada no scroll-timeline do site da
  Interprefy (referência enviada) — feita com motion/react
  (useScroll + useTransform), já instalado no projecto.
*/

const CHAPTER_STRUCTURE = [
  { key: "porque-escolher", itemKeys: ["experiencia", "especialistas", "profissionais", "personalizadas", "qualidade"] },
  { key: "solucoes-medida", itemKeys: ["sob-medida", "tecnologia", "compliance", "suporte"] },
  { key: "casos-sucesso", itemKeys: ["t24", "processos", "suporte-tecnico"] },
];

// Cada linha tem o seu próprio useReveal — por isso vive num
// subcomponente (chamado dentro de um .map, mas sempre com a mesma
// contagem de itens por capítulo, por isso é seguro em relação às
// regras dos hooks).
function TimelineRow({ item, index }) {
  const [ref, visible] = useReveal();
  const side = index % 2 === 0 ? "left" : "right";

  return (
    <div ref={ref} className={revealClass(`ibtm-wct-row ibtm-wct-row-${side}`, visible)}>
      <div className="ibtm-wct-row-content">
        <h4>{item.title}</h4>
        <p>{item.text}</p>
      </div>
      <span className="ibtm-wct-dot" aria-hidden="true" />
    </div>
  );
}

function ChapterTimeline({ chapter }) {
  const trackRef = useRef(null);

  // Progresso de 0 a 1 conforme o capítulo passa pelo centro do
  // ecrã — é isto que preenche a linha azul, tal como o "mid-line"
  // do site de referência.
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 0.8", "end 0.35"],
  });
  const fillScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div className="ibtm-wct-chapter">
      <div className="ibtm-wct-head">
        <p className="ibtm-section-eyebrow">{chapter.eyebrow}</p>
        <h2 className="ibtm-section-title">{chapter.title}</h2>
      </div>

      <div className="ibtm-wct-track" ref={trackRef}>
        <div className="ibtm-wct-line-base" aria-hidden="true" />
        <motion.div className="ibtm-wct-line-fill" style={{ scaleY: fillScale }} aria-hidden="true" />

        {chapter.items.map((item, index) => (
          <TimelineRow key={item.key} item={item} index={index} />
        ))}
      </div>
    </div>
  );
}

export default function WhyChooseUs() {
  const { t } = useTranslation();

  const chapters = CHAPTER_STRUCTURE.map((chapterDef) => ({
    key: chapterDef.key,
    eyebrow: t(`wct.chapters.${chapterDef.key}.eyebrow`),
    title: t(`wct.chapters.${chapterDef.key}.title`),
    items: chapterDef.itemKeys.map((itemKey) => ({
      key: itemKey,
      title: t(`wct.chapters.${chapterDef.key}.items.${itemKey}.title`),
      text: t(`wct.chapters.${chapterDef.key}.items.${itemKey}.text`),
    })),
  }));

  return (
    <section className="ibtm-wct" id="porque-ibtm">
      {chapters.map((chapter) => (
        <ChapterTimeline key={chapter.key} chapter={chapter} />
      ))}
    </section>
  );
}
