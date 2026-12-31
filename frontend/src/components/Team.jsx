import { useEffect, useState } from "react";

import useReveal, { revealClass } from "../hooks/useReveal";
import { getTeamContent } from "../api/team";
import { useLocalized } from "../i18n/localized";
import { NumberedCard } from "./cards/NumberedCard";

const DEFAULT_CONTENT = {
  eyebrow: "Nossa equipa, seu sucesso!",
  title: "Equipa da IBTM",
  intro:
    "A nossa equipa é composta por consultores seniores certificados e especialistas com " +
    "mais de 10 anos de experiência em Temenos T24, analistas funcionais, desenvolvedores " +
    "especializados e treinadores em sistemas bancários.",
  members: [
    {
      id: "d1",
      icon: "clock",
      title: "Consultores Seniores Certificados",
      text: "Mais de 10 anos de experiência em Temenos T24, a garantir implementações sólidas e alinhadas às melhores práticas do sector bancário.",
    },
    {
      id: "d2",
      icon: "layers",
      title: "Analistas Funcionais",
      text: "Traduzem os requisitos do negócio em soluções técnicas precisas, para que cada processo bancário funcione como deve.",
    },
    {
      id: "d3",
      icon: "workflow",
      title: "Desenvolvedores Especializados",
      text: "Personalizam e integram o sistema T24 à medida da realidade de cada instituição financeira.",
    },
    {
      id: "d4",
      icon: "users",
      title: "Treinadores em Sistemas Bancários",
      text: "Capacitam as equipas dos nossos clientes para uma utilização autónoma e eficiente das plataformas implementadas.",
    },
  ],
};

export default function Team() {
  const L = useLocalized();
  const [headRef, headVisible] = useReveal();
  const [trackRef, trackVisible] = useReveal();
  const [content, setContent] = useState(DEFAULT_CONTENT);

  useEffect(() => {
    getTeamContent()
      .then((data) => setContent(data))
      .catch(() => {
      });
  }, []);

  return (
    <section className="ibtm-team" id="equipa">
      <div ref={headRef} className={revealClass("ibtm-team-head", headVisible)}>
        <p className="ibtm-section-eyebrow">{L(content, "eyebrow")}</p>
        <h2 className="ibtm-section-title">{L(content, "title")}</h2>
        <p className="ibtm-team-intro">{L(content, "intro")}</p>
      </div>

      <div ref={trackRef} className={revealClass("ibtm-team-track", trackVisible)}>
        {content.members.map((member, index) => (
          <NumberedCard key={member.id} index={index} title={L(member, "title")} text={L(member, "text")} />
        ))}
      </div>
    </section>
  );
}
