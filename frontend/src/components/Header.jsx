import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Menu, X, ChevronDown, Landmark, LogIn } from "lucide-react";

import LanguageSwitch from "./LanguageSwitch";
import ibtmLogo from "../assets/ibtm-logo.png";

// NAV_LINKS fica aqui dentro (não em Home.jsx) — só o Header precisa
// disto, tanto para o menu normal como para o painel de telemóvel.
// "labelKey" aponta para header.nav.* no i18n — o texto real só é
// resolvido dentro do componente, onde já há acesso a "t".
const NAV_LINKS = [
  { href: "#home", labelKey: "home" },
  { href: "#sobre", labelKey: "about" },
  { href: "#valores", labelKey: "values" },
  { href: "#servicos", labelKey: "services" },
  { href: "#equipa", labelKey: "team" },
  { href: "#galeria", labelKey: "gallery" },
  { href: "#contactos", labelKey: "contact" },
];

export default function Header() {
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [mobileProjectsOpen, setMobileProjectsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(NAV_LINKS[0].href.slice(1));
  const dropdownRef = useRef(null);

  // Os projectos que aparecem no menu suspenso "Projectos" — por
  // agora só o Kukura, mas a lista está pronta para crescer. Vive
  // aqui dentro (não a nível de módulo) só para poder usar "t".
  const PROJECTS = [
    {
      key: "kukura",
      href: "/kukura",
      icon: Landmark,
      name: t("header.kukuraName"),
      description: t("header.kukuraDesc"),
    },
  ];

  // Fecha o menu "Projectos" ao clicar fora dele — comportamento
  // habitual deste tipo de menu (ex: Interprefy).
  useEffect(() => {
    if (!projectsOpen) return undefined;

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProjectsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [projectsOpen]);

  // Scroll-spy: marca como activo, no menu, o link da secção que
  // está visível no meio do ecrã enquanto se faz scroll na página.
  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.href.slice(1))).filter(
      Boolean
    );

    if (sections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header className="ibtm-nav">
        <div className="ibtm-nav-inner">
          <div className="ibtm-nav-brand">
            <img src={ibtmLogo} alt="IBTM — Infobanking Tecnologia Moçambique" className="ibtm-nav-logo" />
          </div>

          <nav className="ibtm-nav-links">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={activeSection === link.href.slice(1) ? "ibtm-is-active" : ""}
              >
                {t(`header.nav.${link.labelKey}`)}
              </a>
            ))}

            <div className="ibtm-nav-dropdown" ref={dropdownRef}>
              <button
                type="button"
                className={`ibtm-nav-dropdown-trigger ${projectsOpen ? "ibtm-is-open" : ""}`}
                onClick={() => setProjectsOpen((v) => !v)}
                aria-expanded={projectsOpen}
              >
                {t("header.projects")}
                <ChevronDown size={15} />
              </button>

              <div className={`ibtm-nav-dropdown-panel ${projectsOpen ? "ibtm-is-open" : ""}`}>
                {PROJECTS.map((project) => {
                  const Icon = project.icon;
                  return (
                    <Link key={project.key} to={project.href} className="ibtm-nav-dropdown-item">
                      <span className="ibtm-nav-dropdown-icon">
                        <Icon size={18} />
                      </span>
                      <span>
                        <strong>{project.name}</strong>
                        <small>{project.description}</small>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <a href="/dev" target="_blank" rel="noreferrer">
              {t("header.dev")}
            </a>
          </nav>

          <div className="ibtm-nav-end">
            <LanguageSwitch />

            <Link to="/login" className="ibtm-nav-login" aria-label={t("header.loginAria")} title={t("header.loginAria")}>
              <LogIn size={17} />
            </Link>

            <button
              type="button"
              className="ibtm-nav-hamburger"
              aria-label={t("header.openMenu")}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* Painel lateral de navegação, só em telemóvel. */}
      <div
        className={`ibtm-nav-drawer-backdrop ${mobileMenuOpen ? "ibtm-is-open" : ""}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      <aside className={`ibtm-nav-drawer ${mobileMenuOpen ? "ibtm-is-open" : ""}`}>
        <div className="ibtm-nav-drawer-header">
          <img src={ibtmLogo} alt="IBTM" className="ibtm-nav-drawer-logo" />
          <button
            type="button"
            className="ibtm-nav-drawer-close"
            aria-label={t("header.closeMenu")}
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <LanguageSwitch />

        <nav className="ibtm-nav-drawer-links">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={activeSection === link.href.slice(1) ? "ibtm-is-active" : ""}
              onClick={() => setMobileMenuOpen(false)}
            >
              {t(`header.nav.${link.labelKey}`)}
            </a>
          ))}

          <button
            type="button"
            className={`ibtm-nav-drawer-dropdown-trigger ${mobileProjectsOpen ? "ibtm-is-open" : ""}`}
            onClick={() => setMobileProjectsOpen((v) => !v)}
            aria-expanded={mobileProjectsOpen}
          >
            {t("header.projects")}
            <ChevronDown size={16} />
          </button>

          {mobileProjectsOpen && (
            <div className="ibtm-nav-drawer-dropdown-panel">
              {PROJECTS.map((project) => {
                const Icon = project.icon;
                return (
                  <Link
                    key={project.key}
                    to={project.href}
                    className="ibtm-nav-dropdown-item"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span className="ibtm-nav-dropdown-icon">
                      <Icon size={18} />
                    </span>
                    <span>
                      <strong>{project.name}</strong>
                      <small>{project.description}</small>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          <a href="/dev" target="_blank" rel="noreferrer" onClick={() => setMobileMenuOpen(false)}>
            {t("header.dev")}
          </a>

          <Link to="/login" className="ibtm-nav-drawer-login" onClick={() => setMobileMenuOpen(false)}>
            <LogIn size={16} />
            {t("header.loginAria")}
          </Link>
        </nav>
      </aside>
    </>
  );
}