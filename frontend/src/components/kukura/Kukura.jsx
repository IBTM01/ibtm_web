import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, } from "@mui/material";
import {Menu, X } from "lucide-react";

import { useTranslation } from "react-i18next";

import { WaveCanvas } from "../wave-canvas/WaveCanvas";
import KukuraRealtime from "./realtime/KukuraRealtime";
import LanguageSwitch from "../LanguageSwitch";
import { MozambiqueNetworkMap } from "../mozambique/MozambiqueNetworkMap";
import kukuraLogo from "../../assets/kukura.png";
import ibtmLogo from "../../assets/ibtm-logo.png";

import "./kukura.css";

/*
    INTRO / LANDING — "Kukura Microfinanças". Mostrado uma vez, logo
    a seguir ao ecrã obrigatório de troca de palavra-passe do
    primeiro login (nunca antes disso, e nunca para o Portal do
    Cliente — só para STAFF, ver App.jsx/ForceChangePassword.jsx).
    Portado do protótipo standalone (frontend/standalone/
    kukura-landing/), já eliminado — esta é agora a única versão.

    - WaveCanvas do hero é o componente REAL já usado nas páginas de
      login (ver WaveCanvas.jsx), nunca uma cópia à parte.
    - Todas as classes em intro.css levam o prefixo "intro-", de
      propósito, para nunca colidir com o resto do App.css.
    - Nada disto lê/escreve na API — é puramente uma página de
      apresentação, sem qualquer estado de sessão.

    onContinue — chamado quando o utilizador decide mesmo avançar
    para o sistema (ver popup de fim de página abaixo). Quem usa
    <Intro /> é que decide o que isso significa (redireccionar para
    o dashboard, fechar este ecrã, etc.) — este componente nunca
    navega sozinho.
*/

// Aparece com um fade + slight slide-up assim que entra no ecrã, uma
// única vez — mesmo princípio já usado no protótipo (lá era
// IntersectionObserver puro sobre o DOM; aqui, a versão em hook).
function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return [ref, visible];
}

function revealClass(base, visible) {
  return `intro-reveal ${base ? base + " " : ""}${visible ? "intro-in" : ""}`.trim();
}

export default function Kukura() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  // Não há "sistema" para onde continuar aqui (isto é uma página de
  // apresentação dentro do site da IBTM, não um portão de entrada
  // antes da aplicação) — "Prosseguir" volta à página principal da
  // IBTM em vez de entrar numa aplicação.
  const onContinue = () => navigate("/");

  const NAV_LINKS = [
    { href: "#objectivos", label: t("kukura.nav.objectives") },
    { href: "#modulos", label: t("kukura.nav.modules") },
    { href: "#seguranca", label: t("kukura.nav.security") },
    { href: "#portal", label: t("kukura.nav.portal") },
    { href: "#contacto", label: t("kukura.nav.contact") },
  ];

  const OBJECTIVES = ["o1", "o2", "o3", "o4", "o5", "o6", "o7"].map((key) => ({
    key,
    title: t(`kukura.objectives.items.${key}.title`),
    text: t(`kukura.objectives.items.${key}.text`),
  }));

  const MODULE_KEYS = ["customers", "documents", "loans", "accounting", "reports", "tasks", "guarantees", "users", "customerConfig", "notifications", "administration"];
  const MODULES = MODULE_KEYS.map((key) => ({
    key,
    name: t(`kukura.modules.items.${key}.name`),
    desc: t(`kukura.modules.items.${key}.desc`),
  }));

  const ORBIT_INNER = [
    { labelKey: "customers", dot: "a", angle: 40 },
    { labelKey: "loans", dot: "c", angle: 130 },
    { labelKey: "reports", dot: "e", angle: 220 },
    { labelKey: "users", dot: "h", angle: 310 },
  ].map((item) => ({ ...item, label: t(`kukura.modules.items.${item.labelKey}.name`) }));

  const ORBIT_OUTER = [
    { labelKey: "documents", dot: "b", angle: 15 },
    { labelKey: "accounting", dot: "d", angle: 66 },
    { labelKey: "tasks", dot: "f", angle: 117 },
    { labelKey: "guarantees", dot: "g", angle: 169 },
    { labelKey: "notifications", dot: "i", angle: 220 },
    { labelKey: "customerConfig", dot: "j", angle: 271 },
    { labelKey: "administration", dot: "k", angle: 323 },
  ].map((item) => ({ ...item, label: t(`kukura.modules.items.${item.labelKey}.name`) }));

  const SECURITY_POINTS = ["s1", "s2", "s3", "s4", "s5", "s6"].map((key) => t(`kukura.security.points.${key}`));

  const PORTAL_POINTS = ["p1", "p2", "p3", "p4", "p5"].map((key) => t(`kukura.portal.points.${key}`));

  // Menu de telemóvel (hamburger) — só existe porque .intro-nav-links
  // desaparece por completo abaixo dos 860px (ver intro.css); sem
  // isto, ficava sem nenhuma forma de navegar pelas secções no
  // telemóvel, só o logótipo.
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [introTextRef, introTextVisible] = useReveal();
  const [objectivesHeadRef, objectivesHeadVisible] = useReveal();
  const [objectivesGridRef, objectivesGridVisible] = useReveal();
  const [architectureHeadRef, architectureHeadVisible] = useReveal();
  const [diagramRef, diagramVisible] = useReveal();
  const [partitionsRef, partitionsVisible] = useReveal();
  const [modulesHeadRef, modulesHeadVisible] = useReveal();
  const [orbitWrapRef, orbitWrapVisible] = useReveal();
  const [modulesGridRef, modulesGridVisible] = useReveal();
  const [securityRef, securityVisible] = useReveal();
  const [portalRef, portalVisible] = useReveal();
  const [realtimeRef, realtimeVisible] = useReveal();
  const [historyRef, historyVisible] = useReveal();

  // OBJECTIVOS — um de cada vez, com crossfade lento (ver
  // .intro-objective-card em intro.css), avançando sozinho a cada
  // ~4.2s. "Ver tudo" troca para a grelha normal, sem animação.
  const [currentObjective, setCurrentObjective] = useState(0);
  const [showAllObjectives, setShowAllObjectives] = useState(false);

  useEffect(() => {
    if (showAllObjectives) return undefined;

    const id = window.setInterval(() => {
      setCurrentObjective((current) => (current + 1) % OBJECTIVES.length);
    }, 4200);

    return () => window.clearInterval(id);
  }, [showAllObjectives]);

  // REPARTIÇÕES — animação de "criação" em loop infinito: Repartição
  // A, depois B, depois B.1 (sub-repartição de B); mantém-se visível
  // uns segundos, desfaz tudo, pausa breve, e recomeça — enquanto a
  // secção estiver no ecrã (dispara ao entrar, ver useReveal acima).
  const [partitionStage, setPartitionStage] = useState(0);

  useEffect(() => {
    if (!partitionsVisible) return undefined;

    let stopped = false;
    const timers = [];

    function playOnce() {
      timers.push(window.setTimeout(() => !stopped && setPartitionStage(1), 300));
      timers.push(window.setTimeout(() => !stopped && setPartitionStage(2), 1100));
      timers.push(window.setTimeout(() => !stopped && setPartitionStage(3), 1900));
    }

    function loop() {
      playOnce();

      timers.push(
        window.setTimeout(() => {
          if (stopped) return;
          setPartitionStage(0);
          timers.push(window.setTimeout(() => !stopped && loop(), 700));
        }, 4200)
      );
    }

    loop();

    return () => {
      stopped = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [partitionsVisible]);

  /*
      POPUP DE FIM DE PÁGINA — assim que o utilizador chega ao fundo
      (rodapé visível), aparece uma única vez, com blur no resto da
      página. "Ficar" fecha o popup/blur mas deixa o botão
      "Prosseguir" sempre visível a partir daí (fixo no ecrã), para
      poder avançar quando quiser, sem ter de voltar a fazer scroll
      até ao fundo.
  */
  const footerSentinelRef = useRef(null);
  const [reachedEnd, setReachedEnd] = useState(false);
  const [showEndPopup, setShowEndPopup] = useState(false);
  const [showFloatingContinue, setShowFloatingContinue] = useState(false);

  useEffect(() => {
    const el = footerSentinelRef.current;
    if (!el || reachedEnd) return undefined;

    if (!("IntersectionObserver" in window)) {
      setReachedEnd(true);
      setShowEndPopup(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setReachedEnd(true);
            setShowEndPopup(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0 }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, [reachedEnd]);

  const handleStay = () => {
    setShowEndPopup(false);
    setShowFloatingContinue(true);
  };

  const handleContinue = () => {
    setShowEndPopup(false);
    onContinue?.();
  };

  return (
    <div className="intro-page">
      {/* ============ NAV ============ */}
      <header className="intro-nav">
        <div className="intro-nav-inner">
          <div className="intro-nav-brand">
            <img src={kukuraLogo} alt="Kukura Microfinanças" className="intro-nav-logo" />
          </div>

          <nav className="intro-nav-links">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <LanguageSwitch className="intro-nav-lang" />

          <button
            type="button"
            className="intro-nav-hamburger"
            aria-label={t("header.openMenu")}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={22} />
          </button>
        </div>
      </header>

      {/* Painel lateral de navegação, só em telemóvel — abre a
          partir do botão hamburger acima. */}
      <div className={`intro-nav-drawer-backdrop ${mobileMenuOpen ? "intro-is-open" : ""}`} onClick={() => setMobileMenuOpen(false)} />

      <aside className={`intro-nav-drawer ${mobileMenuOpen ? "intro-is-open" : ""}`}>
        <div className="intro-nav-drawer-header">
          <img src={kukuraLogo} alt="Kukura Microfinanças" className="intro-nav-drawer-logo" />
          <button
            type="button"
            className="intro-nav-drawer-close"
            aria-label={t("header.closeMenu")}
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <LanguageSwitch className="intro-nav-drawer-lang" />

        <nav className="intro-nav-drawer-links">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)}>
              {link.label}
            </a>
          ))}
        </nav>
      </aside>

      {/* ============ HERO ============ */}
      <section className="intro-hero">
        <WaveCanvas />

        <div className="intro-hero-inner">
          <div className="intro-hero-top">
            <p className="intro-hero-eyebrow">{t("kukura.hero.eyebrow")}</p>
            <span className="intro-hero-version">v1.0.0</span>
          </div>

          <div className="intro-hero-columns">
            <div className="intro-hero-col">
              <h1 className="intro-hero-title">
                {t("kukura.hero.title")}
              </h1>
            </div>

            <div className="intro-hero-col">
              <p className="intro-hero-sub">
                {t("kukura.hero.subtitle")}
              </p>
            </div>
          </div>

          <div className="intro-hero-actions">
            <a href="#modulos" className="intro-btn intro-btn-primary">{t("kukura.hero.seeModules")}</a>
            <a href="#portal" className="intro-btn intro-btn-ghost">{t("kukura.hero.portalClient")}</a>
          </div>

          <div className="intro-hero-credit">
            {t("kukura.hero.developedBy")} <strong>IBTM</strong> — Infobanking Tecnologia Moçambique · 2026
          </div>
        </div>
      </section>

      {/* ============ VALUE STRIP ============ */}
      <section className="intro-value-strip">
        <div className="intro-value-strip-inner">
          <div className="intro-value-item">
            <span className="intro-value-num">11</span>
            <span className="intro-value-label">{t("kukura.value.modules")}</span>
          </div>
          <div className="intro-value-divider" aria-hidden="true"></div>
          <div className="intro-value-item">
            <span className="intro-value-num">24/7</span>
            <span className="intro-value-label">{t("kukura.value.portal")}</span>
          </div>
          <div className="intro-value-divider" aria-hidden="true"></div>
          <div className="intro-value-item">
            <span className="intro-value-num">MZN</span>
            <span className="intro-value-label">{t("kukura.value.currency")}</span>
          </div>
        </div>
      </section>

      {/* ============ INTRODUÇÃO ============ */}
      <section className="intro-intro">
        <div ref={introTextRef} className={revealClass("intro-intro-inner", introTextVisible)}>
          <p className="intro-section-eyebrow">{t("kukura.intro.eyebrow")}</p>
          <h2 className="intro-section-title">{t("kukura.intro.title")}</h2>
          <p className="intro-intro-text">
            {t("kukura.intro.text1")}
          </p>
          <p className="intro-intro-text">
            {t("kukura.intro.text2")}
          </p>
        </div>
      </section>

      {/* ============ OBJECTIVOS ============ */}
      <section className="intro-objectives" id="objectivos">
        <div ref={objectivesHeadRef} className={revealClass("intro-objectives-head", objectivesHeadVisible)}>
          <p className="intro-section-eyebrow">{t("kukura.objectives.eyebrow")}</p>
          <h2 className="intro-section-title">{t("kukura.objectives.title")}</h2>

          <button
            type="button"
            className="intro-objectives-toggle"
            onClick={() => setShowAllObjectives((value) => !value)}
          >
            {showAllObjectives ? t("kukura.objectives.viewOne") : t("kukura.objectives.viewAll")}
          </button>
        </div>

        <div
          ref={objectivesGridRef}
          className={`${revealClass("intro-objectives-grid", objectivesGridVisible)} ${showAllObjectives ? "intro-show-all" : ""}`}
        >
          {OBJECTIVES.map((objective, index) => (
            <div
              key={objective.key}
              className={`intro-objective-card ${!showAllObjectives && index === currentObjective ? "intro-is-active" : ""}`}
            >
              <span className="intro-objective-index">{String(index + 1).padStart(2, "0")}</span>
              <h3>{objective.title}</h3>
              <p>{objective.text}</p>
            </div>
          ))}
        </div>

        {!showAllObjectives && (
          <div className="intro-objectives-dots" aria-hidden="true">
            {OBJECTIVES.map((objective, index) => (
              <span
                key={objective.key}
                className={`intro-objectives-dot ${index === currentObjective ? "intro-is-active" : ""}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* ============ ARQUITECTURA ============ */}
      <section className="intro-architecture">
        <div ref={architectureHeadRef} className={revealClass("intro-architecture-head", architectureHeadVisible)}>
          <p className="intro-section-eyebrow">{t("kukura.architecture.eyebrow")}</p>
          <h2 className="intro-section-title">{t("kukura.architecture.title")}</h2>
        </div>

        <div ref={diagramRef} className={revealClass("intro-diagram-card", diagramVisible)}>
          <div className="intro-diagram-row intro-diagram-row-top">
            <div className="intro-diagram-box">
              <div className="intro-diagram-box-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M4 5h16M4 12h16M4 19h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <h3>{t("kukura.architecture.consoleTitle")}</h3>
              <p>{t("kukura.architecture.consoleDesc")}</p>
            </div>

            <div className="intro-diagram-box">
              <div className="intro-diagram-box-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              </div>
              <h3>{t("kukura.architecture.portalTitle")}</h3>
              <p>{t("kukura.architecture.portalDesc")}</p>
            </div>
          </div>

          <div className="intro-diagram-connector" aria-hidden="true">
            <svg viewBox="0 0 400 60" preserveAspectRatio="none">
              <path d="M100 0 V22 H300 V0" fill="none" stroke="#c9d3e2" strokeWidth="2" />
              <path d="M200 22 V44" fill="none" stroke="#c9d3e2" strokeWidth="2" />
            </svg>
          </div>

          <div className="intro-diagram-row">
            <div className="intro-diagram-box intro-diagram-box-wide">
              <h3>{t("kukura.architecture.dbTitle")}</h3>
              <p>{t("kukura.architecture.dbCustomers")} · {t("kukura.architecture.dbLoans")} · {t("kukura.architecture.dbAccounting")} · {t("kukura.architecture.dbUsers")}</p>
            </div>
          </div>
        </div>

        <div ref={partitionsRef} className={revealClass("intro-partitions-illustration", partitionsVisible)}>
          <p className="intro-partitions-caption">
            <strong>{t("kukura.partitions.captionStrong")}</strong> — {t("kukura.partitions.captionRest")}
          </p>

          <div className="intro-partitions-row">
            <div className="intro-partition-node intro-partition-node-main">
              <div className="intro-partition-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="3" width="16" height="18" rx="1.5" stroke="currentColor" strokeWidth="2" />
                  <path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <span>{t("kukura.partitions.mainInstitution")}</span>
            </div>

            <div className={`intro-partition-node intro-partition-anim ${partitionStage >= 1 ? "intro-is-created" : ""}`}>
              <div className="intro-partition-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <ellipse cx="12" cy="6" rx="8" ry="3" stroke="currentColor" strokeWidth="2" />
                  <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6" stroke="currentColor" strokeWidth="2" />
                  <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" stroke="currentColor" strokeWidth="2" />
                </svg>
              </div>
              <span>{t("kukura.partitions.branchA")}</span>
            </div>

            <div className="intro-partition-group">
              <div className={`intro-partition-node intro-partition-anim ${partitionStage >= 2 ? "intro-is-created" : ""}`}>
                <div className="intro-partition-icon">
                  <svg viewBox="0 0 24 24" fill="none">
                    <ellipse cx="12" cy="6" rx="8" ry="3" stroke="currentColor" strokeWidth="2" />
                    <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6" stroke="currentColor" strokeWidth="2" />
                    <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </div>
                <span>{t("kukura.partitions.branchB")}</span>
              </div>

              <div className="intro-partition-sub-connector" aria-hidden="true"></div>

              <div className={`intro-partition-node intro-partition-node-sub intro-partition-anim ${partitionStage >= 3 ? "intro-is-created" : ""}`}>
                <div className="intro-partition-icon">
                  <svg viewBox="0 0 24 24" fill="none">
                    <ellipse cx="12" cy="6" rx="8" ry="3" stroke="currentColor" strokeWidth="2" />
                    <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6" stroke="currentColor" strokeWidth="2" />
                    <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </div>
                <span>{t("kukura.partitions.branchB1")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ MÓDULOS (órbita) ============ */}
      <section className="intro-modules" id="modulos">
        <div className="intro-modules-hero">
          <div ref={modulesHeadRef} className={revealClass("intro-modules-head", modulesHeadVisible)}>
            <p className="intro-section-eyebrow">{t("kukura.modules.eyebrow")}</p>
            <h2 className="intro-section-title">{t("kukura.modules.title")}</h2>
          </div>

          <div ref={orbitWrapRef} className={revealClass("intro-orbit-wrap", orbitWrapVisible)}>
            <div className="intro-orbit" aria-label={t("kukura.modules.orbitAria")}>
              <span className="intro-orbit__ring intro-orbit__ring--1" aria-hidden="true"></span>
              <span className="intro-orbit__ring intro-orbit__ring--2" aria-hidden="true"></span>
              <span className="intro-orbit__ring intro-orbit__ring--3" aria-hidden="true"></span>

              <span className="intro-orbit__core" aria-hidden="true">
                <img src={kukuraLogo} alt="" className="intro-orbit__core-logo" />
              </span>

              <div className="intro-orbit__track" style={{ "--dur": "38s" }}>
                {ORBIT_INNER.map((item) => (
                  <span key={item.dot} className="intro-orbit__node" style={{ "--a": `${item.angle}deg`, "--r": "145px" }}>
                    <span className="intro-orbit__spin" style={{ "--dur": "38s" }}>
                      <span className="intro-pill intro-pill-orbit">
                        <i className={`intro-dot intro-dot-${item.dot}`} />
                        {item.label}
                      </span>
                    </span>
                  </span>
                ))}
              </div>

              <div className="intro-orbit__track intro-orbit__track--rev" style={{ "--dur": "66s" }}>
                {ORBIT_OUTER.map((item) => (
                  <span key={item.dot} className="intro-orbit__node" style={{ "--a": `${item.angle}deg`, "--r": "315px" }}>
                    <span className="intro-orbit__spin" style={{ "--dur": "66s" }}>
                      <span className="intro-pill intro-pill-orbit">
                        <i className={`intro-dot intro-dot-${item.dot}`} />
                        {item.label}
                      </span>
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div ref={modulesGridRef} className={revealClass("intro-modules-grid", modulesGridVisible)}>
          {MODULES.map((module) => (
            <div key={module.key} className="intro-module-item">
              <h4>{module.name}</h4>
              <p>{module.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ SEGURANÇA ============ */}
      <section className="intro-security" id="seguranca">
        <div ref={securityRef} className={revealClass("intro-security-inner", securityVisible)}>
          <div className="intro-security-copy">
            <p className="intro-section-eyebrow intro-section-eyebrow-light">{t("kukura.security.eyebrow")}</p>
            <h2 className="intro-section-title intro-section-title-white">{t("kukura.security.title")}</h2>
            <p className="intro-security-lead">{t("kukura.security.lead")}</p>
          </div>

          <ul className="intro-security-list">
            {SECURITY_POINTS.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ PORTAL DO CLIENTE ============ */}
      <section className="intro-portal" id="portal">
        <div ref={portalRef} className={revealClass("intro-portal-inner", portalVisible)}>
          <div className="intro-portal-copy">
            <p className="intro-section-eyebrow">{t("kukura.portal.eyebrow")}</p>
            <h2 className="intro-section-title">{t("kukura.portal.title")}</h2>
            <p className="intro-portal-text">
              {t("kukura.portal.text")}
            </p>
            <ul className="intro-portal-list">
              {PORTAL_POINTS.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>

          <div className="intro-portal-visual" aria-hidden="true">
            <div className="intro-portal-card">
              <div className="intro-portal-card-row intro-portal-card-row-title"></div>
              <div className="intro-portal-card-row"></div>
              <div className="intro-portal-card-row intro-short"></div>
              <div className="intro-portal-card-chip"></div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ ACTIVIDADE EM TEMPO REAL ============ */}
      <section className="intro-realtime">
        <div ref={realtimeRef} className={revealClass("intro-realtime-inner", realtimeVisible)}>
          <p className="intro-section-eyebrow intro-section-eyebrow-light">{t("kukura.realtime.eyebrow")}</p>
          <h2 className="intro-section-title intro-section-title-light">{t("kukura.realtime.title")}</h2>
<Box sx={{display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", mt: 12}}>
          <div className="intro-realtime-stage">
            <KukuraRealtime />
          </div>  
</Box>

        </div>
      </section>

      {/* ============ HISTÓRICO / EQUIPA ============ */}
      <section className="intro-history">
        <div ref={historyRef} className={revealClass("intro-history-inner", historyVisible)}>
          <p className="intro-section-eyebrow">{t("kukura.history.eyebrow")}</p>
          <p className="intro-history-text">
            {t("kukura.history.text")}
          </p>
        </div>
      </section>

      <MozambiqueNetworkMap />

      {/* ============ FOOTER ============ */}
      <footer className="intro-footer" id="contacto">
        <div className="intro-footer-inner">
          <div className="intro-footer-brand">
            <img src={kukuraLogo} alt="Kukura Microfinanças" className="intro-footer-logo" />
            <p className="intro-footer-tagline">{t("kukura.footer.tagline")}</p>
          </div>

          <div className="intro-footer-col">
            <span className="intro-footer-heading">{t("kukura.footer.developedBy")}</span>
            <div className="intro-footer-ibtm-plate">
              <img src={ibtmLogo} alt="IBTM — Infobanking Tecnologia Moçambique" className="intro-footer-ibtm-logo" />
            </div>
          </div>

          <div className="intro-footer-col">
            <span className="intro-footer-heading">{t("kukura.footer.contactHeading")}</span>
            <span className="intro-footer-text">Avenida Kenneth Kaunda, Nº 1202</span>
            <span className="intro-footer-text">Bairro da Sommershield, Maputo</span>
            <span className="intro-footer-text">+258 82 531 0347</span>
            <span className="intro-footer-text">info@ibtm.co.mz</span>
          </div>

          <div className="intro-footer-col">
            <span className="intro-footer-heading">{t("kukura.footer.linksHeading")}</span>
            <nav className="intro-footer-links">
              {NAV_LINKS.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div className="intro-footer-bottom">
          <span>© 2026 IBTM. {t("kukura.footer.rights")}</span>
        </div>

        <div ref={footerSentinelRef} className="intro-footer-sentinel" aria-hidden="true" />
      </footer>

      {showEndPopup && (
        <div className="intro-end-overlay" role="dialog" aria-modal="true">
          <div className="intro-end-card">
            <h3>{t("kukura.endPopup.title")}</h3>
            <p>
              {t("kukura.endPopup.text")}
            </p>
            <div className="intro-end-actions">
              <button type="button" className="intro-btn intro-btn-ghost-dark" onClick={handleStay}>
                {t("kukura.endPopup.stay")}
              </button>
              <button type="button" className="intro-btn intro-btn-primary" onClick={handleContinue}>
                {t("kukura.endPopup.continueBtn")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showFloatingContinue && !showEndPopup && (
        <button type="button" className="intro-floating-continue" onClick={handleContinue}>
          {t("kukura.endPopup.continueBtn")}
        </button>
      )}
    </div>
  );
}
