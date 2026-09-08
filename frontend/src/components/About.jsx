import { useEffect, useState } from "react";

import useReveal, { revealClass } from "../hooks/useReveal";
import { getAboutContent } from "../api/about";
import { resolveUploadUrl } from "../api/uploads";
import { resolveAboutCardIcon } from "../config/aboutCardIcons";
import { ServiceCard } from "./cards/ServiceCard";
import { ProgressTracker } from "./cards/ProgressTracker";
import "./cards/cards.css";

// Mesmo texto que estava directamente aqui antes — agora serve só
// de valor por omissão, enquanto o pedido ao backend não responde
// (ou se falhar), para a secção nunca aparecer vazia.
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
  const [headRef, headVisible] = useReveal();
  const [overviewRef, overviewVisible] = useReveal();
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  useEffect(() => {
    getAboutContent()
      .then((data) => setContent(data))
      .catch(() => {
        // Backend indisponível — fica com o texto por omissão, sem
        // rebentar a página.
      });
  }, []);

  // Assim que os cartões chegam (por omissão ou do backend), o
  // primeiro fica seleccionado — tal como no pacote original
  // ("real-time" era o primeiro, fixo; aqui é sempre o primeiro,
  // seja lá qual for o conteúdo).
  useEffect(() => {
    if (content.cards.length > 0) {
      setSelectedId(content.cards[0].id);
    }
  }, [content]);

  const activeId = hoveredId || selectedId;

  // Cartões (e a linha) precisam de {id, title, description} — o
  // conteúdo do "Sobre Nós" guarda a descrição em "text", não
  // "description", por isso adapta-se aqui, sem mudar o resto da
  // Administração.
  const trackerCards = content.cards.map((item) => ({ id: item.id, title: item.title }));

  return (
    <section className="ibtm-about" id="sobre">
      <div ref={headRef} className={revealClass("ibtm-about-head", headVisible)}>
        <p className="ibtm-section-eyebrow">{content.eyebrow}</p>
        <h2 className="ibtm-section-title">{content.title}</h2>

        {content.paragraphs.map((paragraph) => (
          <p key={paragraph.id} className="ibtm-about-text">
            {paragraph.text}
          </p>
        ))}
      </div>

      <div className="ibtm-about-overview">
        <p className="ibtm-about-overview-eyebrow">{content.overviewEyebrow}</p>
        <h3 className="ibtm-about-overview-title">{content.overviewTitle}</h3>
      </div>

      <div ref={overviewRef} className={revealClass("cards-wrapper", overviewVisible)}>
        <div className="cards-grid" style={{ "--card-count": content.cards.length }}>
          {content.cards.map((item, index) => {
            const Icon = resolveAboutCardIcon(item.icon, index);
            return (
              <ServiceCard
                key={item.id}
                card={{ id: item.id, title: item.title, description: item.text }}
                Icon={Icon}
                imageUrl={item.imageUrl ? resolveUploadUrl(item.imageUrl) : null}
                isActive={selectedId === item.id}
                onSelect={() => setSelectedId(item.id)}
                onHover={() => setHoveredId(item.id)}
                onLeave={() => setHoveredId(null)}
              />
            );
          })}
        </div>

        <ProgressTracker
          cards={trackerCards}
          activeId={activeId}
          onSelect={(id) => setSelectedId(id)}
          onHover={(id) => setHoveredId(id)}
          onLeave={() => setHoveredId(null)}
        />
      </div>
    </section>
  );
}
