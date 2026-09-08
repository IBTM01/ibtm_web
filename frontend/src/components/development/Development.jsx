import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform } from "motion/react";
import { useTranslation } from "react-i18next";
import {
  Code2,
  ArrowRight,
  ChevronDown,
  X,
  Compass,
  PenTool,
  Rocket,
  LifeBuoy,
  Mail,
} from "lucide-react";

import "./Development.css";
import useReveal, { revealClass } from "../../hooks/useReveal";
import { MozambiqueNetworkMap } from "../mozambique/MozambiqueNetworkMap";
import heroVideo from "../../assets/Technology_Working.mp4";
import ibtmLogo from "../../assets/ibtm-logo.png";
import ctaBackground from "../../assets/tea-cup.jpg";

/*
    DEV — página de apresentação da vertente de desenvolvimento de
    software/web/design da IBTM. Standalone (rota "/dev"), sem
    Header/Footer do site, tal como o Welcome — abre sempre num
    separador novo (ver o link no Header/Footer). O "X" no canto
    fecha o separador; se não conseguir (nem todos os browsers
    deixam script fechar uma aba que não foi aberta por script),
    volta para o site principal.
*/

// Secção "O que fazemos" — 6 frentes de trabalho, no mesmo padrão de
// acordeão + painel fixo usado pela Interprefy (lista de camadas à
// esquerda, conteúdo em destaque à direita, uma aberta de cada vez).
function useWorkflowData() {
  const { t } = useTranslation();
  return ["w1", "w2", "w3", "w4", "w5", "w6"].map((key) => ({
    tag: t(`dev.workflow.items.${key}.tag`),
    sub: t(`dev.workflow.items.${key}.sub`),
    heading: {
      pre: t(`dev.workflow.items.${key}.headingPre`),
      em: t(`dev.workflow.items.${key}.headingEm`),
      post: t(`dev.workflow.items.${key}.headingPost`),
    },
    paragraphs: [t(`dev.workflow.items.${key}.p1`), t(`dev.workflow.items.${key}.p2`)],
  }));
}

function useProcessData() {
  const { t } = useTranslation();
  const icons = { p1: Compass, p2: PenTool, p3: Code2, p4: Rocket };
  return ["p1", "p2", "p3", "p4"].map((key) => ({
    icon: icons[key],
    title: t(`dev.process.items.${key}.title`),
    text: t(`dev.process.items.${key}.text`),
  }));
}

// Uma linha da timeline de processo — alterna esquerda/direita,
// tal como em WhyChooseUs.jsx (mesmo padrão, cores adaptadas ao
// fundo escuro desta secção).
function ProcessRow({ step, index }) {
  const [ref, visible] = useReveal();
  const Icon = step.icon;
  const side = index % 2 === 0 ? "left" : "right";

  return (
    <div ref={ref} className={revealClass(`ibtm-dev-timeline-row ibtm-dev-timeline-row-${side}`, visible)}>
      <div className="ibtm-dev-timeline-content">
        <span className="ibtm-dev-timeline-number">{String(index + 1).padStart(2, "0")}</span>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
      </div>
      <span className="ibtm-dev-timeline-dot" aria-hidden="true">
        <Icon size={14} />
      </span>
    </div>
  );
}

// Conteúdo de uma camada — reaproveitado no painel fixo (desktop) e
// dentro de cada linha do acordeão (mobile).
function WorkflowPanel({ item, index }) {
  const { t } = useTranslation();
  return (
    <>
      <span className="ibtm-wf-pill">{t("dev.workflow.phase")} {String(index + 1).padStart(2, "0")}</span>
      <h3 className="ibtm-wf-heading">
        {item.heading.pre}
        <span className="ibtm-wf-accent">{item.heading.em}</span>
        {item.heading.post}
      </h3>
      {item.paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </>
  );
}

// Secção "O que fazemos" — acordeão de camadas à esquerda (uma aberta
// de cada vez), painel fixo à direita em desktop que troca de
// conteúdo consoante a camada seleccionada; em mobile o mesmo
// conteúdo aparece dentro da própria linha, ao abri-la.
function WorkflowAccordion() {
  const [active, setActive] = useState(0);
  const WORKFLOW = useWorkflowData();

  return (
    <div className="ibtm-wf">
      <div className="ibtm-wf-list">
        {WORKFLOW.map((item, index) => {
          const isOpen = index === active;
          return (
            <div key={item.tag} className={`ibtm-wf-row${isOpen ? " is-open" : ""}`}>
              <button
                type="button"
                className="ibtm-wf-trigger"
                aria-expanded={isOpen}
                onClick={() => setActive(index)}
              >
                <span className="ibtm-wf-num">{String(index + 1).padStart(2, "0")}</span>
                <span className="ibtm-wf-namewrap">
                  <span className="ibtm-wf-name">{item.tag}</span>
                  <span className="ibtm-wf-sub">{item.sub}</span>
                </span>
                <span className="ibtm-wf-chev" aria-hidden="true">
                  <ChevronDown size={18} />
                </span>
              </button>

              <div className="ibtm-wf-mobile-outer">
                <div className="ibtm-wf-mobile-inner">
                  <div className="ibtm-wf-mobile-copy">
                    <WorkflowPanel item={item} index={index} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="ibtm-wf-desktop-panel">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            <WorkflowPanel item={WORKFLOW[active]} index={active} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function Development() {
  const { t } = useTranslation();
  const PROCESS = useProcessData();
  const [heroRef, heroVisible] = useReveal();
  const [expertiseRef, expertiseVisible] = useReveal();
  const [expertiseGridRef, expertiseGridVisible] = useReveal();
  const [processRef, processVisible] = useReveal();
  const [ctaRef, ctaVisible] = useReveal();

  const processTrackRef = useRef(null);
  const { scrollYProgress: processScroll } = useScroll({
    target: processTrackRef,
    offset: ["start 0.8", "end 0.35"],
  });
  const processFillScale = useTransform(processScroll, [0, 1], [0, 1]);

  const handleClose = (event) => {
    event.preventDefault();
    window.close();
    // Se o separador não foi aberto por script (ex: alguém colou o
    // link directamente), "window.close()" não faz nada — manda
    // então para o site principal, em vez de deixar o botão morto.
    window.setTimeout(() => {
      window.location.href = "/home";
    }, 150);
  };

  return (
    <div className="ibtm-page ibtm-dev">
      <button type="button" className="ibtm-dev-close" onClick={handleClose} aria-label={t("dev.close")}>
        <X size={18} />
      </button>

      <div className="ibtm-dev-logo-badge">
        <img src={ibtmLogo} alt="IBTM" className="ibtm-dev-logo" />
      </div>

      {/* ============ HERO ============ */}
      <section className="ibtm-dev-hero">
        <video className="ibtm-dev-hero-video" src={heroVideo} autoPlay loop muted playsInline />
        <div className="ibtm-dev-hero-overlay" aria-hidden="true" />

        <div ref={heroRef} className={revealClass("ibtm-dev-hero-content", heroVisible)}>
          <p className="ibtm-dev-hero-eyebrow">{t("dev.hero.eyebrow")}</p>
          <h1 className="ibtm-dev-hero-title">{t("dev.hero.title")}</h1>
          <p className="ibtm-dev-hero-sub">{t("dev.hero.subtitle")}</p>

          <div className="ibtm-dev-hero-actions">
            <a href="mailto:info@ibtm.co.mz" className="ibtm-dev-btn-primary">
              {t("dev.hero.contactUs")}
              <ArrowRight size={16} />
            </a>
            <Link to="/suporte" target="_blank" rel="noreferrer" className="ibtm-dev-btn-ghost">
              <LifeBuoy size={16} />
              {t("dev.hero.supportRequest")}
            </Link>
          </div>
        </div>
      </section>

      {/* ============ O QUE FAZEMOS ============ */}
      <section className="ibtm-dev-section ibtm-dev-section-dark ibtm-wf-section">
        <div ref={expertiseRef} className={revealClass("ibtm-dev-section-head", expertiseVisible)}>
          <p className="ibtm-dev-eyebrow ibtm-dev-eyebrow-light">{t("dev.workflow.eyebrow")}</p>
          <h2 className="ibtm-dev-title-light">{t("dev.workflow.title")}</h2>
          <p className="ibtm-dev-section-sub ibtm-dev-section-sub-light">{t("dev.workflow.subtitle")}</p>
        </div>

        <div ref={expertiseGridRef} className={revealClass("", expertiseGridVisible)}>
          <WorkflowAccordion />
        </div>
      </section>

      {/* ============ PROCESSO ============ */}
      <section className="ibtm-dev-section ibtm-dev-section-dark">
        <div ref={processRef} className={revealClass("ibtm-dev-section-head", processVisible)}>
          <p className="ibtm-dev-eyebrow ibtm-dev-eyebrow-light">{t("dev.process.eyebrow")}</p>
          <h2 className="ibtm-dev-title-light">{t("dev.process.title")}</h2>
        </div>

        <div className="ibtm-dev-timeline-track" ref={processTrackRef}>
          <div className="ibtm-dev-timeline-line-base" aria-hidden="true" />
          <motion.div className="ibtm-dev-timeline-line-fill" style={{ scaleY: processFillScale }} aria-hidden="true" />

          {PROCESS.map((step, index) => (
            <ProcessRow key={step.title} step={step} index={index} />
          ))}
        </div>
      </section>

      <MozambiqueNetworkMap />

      {/* ============ CTA FINAL ============ */}
      <section className="ibtm-dev-cta" style={{ backgroundImage: `url(${ctaBackground})` }}>
        <div className="ibtm-dev-cta-overlay" aria-hidden="true" />

        <div ref={ctaRef} className={revealClass("ibtm-dev-cta-inner", ctaVisible)}>
          <h2>{t("dev.cta.title")}</h2>
          <p>{t("dev.cta.text")}</p>
          <a href="mailto:info@ibtm.co.mz" className="ibtm-dev-btn-primary">
            <Mail size={16} />
            info@ibtm.co.mz
          </a>
        </div>

        <p className="ibtm-dev-footer-note">© {new Date().getFullYear()} IBTM. {t("dev.cta.rights")}</p>
      </section>
    </div>
  );
}