import { useEffect, useState } from "react";

import useReveal, { revealClass } from "../hooks/useReveal";
import { getAboutContent } from "../api/about";
import { useLocalized } from "../i18n/localized";
import { resolveUploadUrl } from "../api/uploads";
import { resolveAboutCardIcon } from "../config/aboutCardIcons";
import { ServiceCard } from "./cards/ServiceCard";
import "./cards/cards.css";

const DEFAULT_CONTENT = {
  eyebrow: "Sobre a IBTM",
  title: "Quem Somos",
  paragraphs: [
    {
      id: "d1",
      text:
        "A InfoBanking Tecnologia Moçambique (IBTM) é uma empresa de prestação de serviços de " +
        "consultoria em Tecnologia da Informação e Comunicação no sector financeiro e bancário, " +
        "uma solução robusta e reconhecida mundialmente pela sua excelência no segmento bancário.",
    },
    {
      id: "d2",
      text:
        "O nosso compromisso é oferecer soluções personalizadas que atendam de forma eficaz às " +
        "necessidades dos Bancos, Microbancos e Instituições de Crédito, garantindo Eficiência e " +
        "Segurança em cada processo.",
    },
  ],
  overviewEyebrow: "Visão Geral",
  overviewTitle: "Segurança e Eficiência",
  cards: [
    {
      id: "d1",
      icon: "clock",
      title: "Processamento em tempo real",
      text:
        "Processamento imediato de transacções e actualizações, o que é crucial para serviços " +
        "financeiros, melhorando a experiência das instituições de crédito e a tomada de decisões.",
    },
    {
      id: "d2",
      icon: "workflow",
      title: "Automação",
      text:
        "Automatização de tarefas repetitivas e fluxo de trabalho, minimizando a intervenção " +
        "humana, o que leva a ganhos significativos de eficiência e redução de custos.",
    },
    {
      id: "d3",
      icon: "landmark",
      title: "Sistema T24",
      text:
        "Operamos no sistema central bancário T24, um sistema que oferece uma solução abrangente " +
        "e flexível que permite aos bancos serem mais eficientes, ágeis, seguros e centrados no cliente.",
    },
  ],
};

export default function About() {
  const L = useLocalized();
  const [headRef, headVisible] = useReveal();
  const [overviewRef, overviewVisible] = useReveal();
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    getAboutContent()
      .then((data) => setContent(data))
      .catch(() => {
      });
  }, []);

  useEffect(() => {
    if (content.cards.length > 0) {
      setSelectedId(content.cards[0].id);
    }
  }, [content]);

  return (
    <section className="ibtm-about" id="sobre">
      <div ref={headRef} className={revealClass("ibtm-about-head", headVisible)}>
        <p className="ibtm-section-eyebrow">{L(content, "eyebrow")}</p>
        <h2 className="ibtm-section-title">{L(content, "title")}</h2>

        {content.paragraphs.map((paragraph) => (
          <p key={paragraph.id} className="ibtm-about-text">
            {L(paragraph, "text")}
          </p>
        ))}
      </div>

      <div className="ibtm-about-overview">
        <p className="ibtm-about-overview-eyebrow">{L(content, "overviewEyebrow")}</p>
        <h3 className="ibtm-about-overview-title">{L(content, "overviewTitle")}</h3>
      </div>

      <div ref={overviewRef} className={revealClass("cards-wrapper", overviewVisible)}>
        <div className="cards-grid" style={{ "--card-count": content.cards.length }}>
          {content.cards.map((item, index) => {
            const Icon = resolveAboutCardIcon(item.icon, index);
            return (
              <ServiceCard
                key={item.id}
                card={{ id: item.id, title: L(item, "title"), description: L(item, "text") }}
                Icon={Icon}
                imageUrl={item.imageUrl ? resolveUploadUrl(item.imageUrl) : null}
                isActive={selectedId === item.id}
                onSelect={() => setSelectedId(item.id)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
