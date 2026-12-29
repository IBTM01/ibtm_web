import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ibtmLogo from "../assets/ibtm-logo.png";

const MAP_ADDRESS = "Avenida Kenneth Kaunda, N.1202, Bairro da Sommershield, Maputo - Moçambique";
const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_ADDRESS)}&output=embed`;

export default function Footer({ showWave }) {
  const { t } = useTranslation();

  const FOOTER_LINKS = [
    { href: "#home", label: t("header.nav.home") },
    { href: "#sobre", label: t("header.nav.about") },
    { href: "#valores", label: t("header.nav.values") },
    { href: "#servicos", label: t("header.nav.services") },
    { href: "#equipa", label: t("header.nav.team") },
    { href: "/ficheiros", label: t("header.nav.files"), external: true },
    { href: "#galeria", label: t("header.nav.gallery") },
    { href: "#contactos", label: t("header.nav.contact") },
    { href: "/suporte", label: t("footer.supportRequest") },
    { href: "/dev", label: t("footer.dev"), external: true },
    { href: "/login", label: t("header.loginAria") },
  ];

  const mapRef = useRef(null);
  const [mapWidth, setMapWidth] = useState(0);

  // O mapa do Google não se reajusta sozinho quando a largura muda
  useEffect(() => {
    let timer;
    const observer = new ResizeObserver(([entry]) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setMapWidth(Math.round(entry.contentRect.width)), 250);
    });
    observer.observe(mapRef.current);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return (
    <footer className="ibtm-footer">

      <div className="ibtm-footer-inner">
        {/* 1. Logótipo + tagline */}
        <div className="ibtm-footer-col">
          <div className="ibtm-nav-brand">
            <img src={ibtmLogo} alt="IBTM" className="ibtm-nav-logo" />
          </div>
          <p className="ibtm-footer-tagline">{t("footer.tagline")}</p>
        </div>

        {/* 2. Links (mesmos do cabeçalho) */}
        <div className="ibtm-footer-col">
          <span className="ibtm-footer-heading">{t("footer.linksHeading")}</span>
          <nav className="ibtm-footer-links">
            {FOOTER_LINKS.map((link) => {
              if (link.href.startsWith("#")) {
                return (
                  <a key={link.href} href={link.href}>
                    {link.label}
                  </a>
                );
              }
              if (link.external) {
                return (
                  <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                );
              }
              return (
                <Link key={link.href} to={link.href}>
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* 3. Contacto */}
        <div className="ibtm-footer-col">
          <span className="ibtm-footer-heading">{t("footer.contactHeading")}</span>
          <p className="ibtm-footer-text">Avenida Kenneth Kaunda, Nº 1202</p>
          <p className="ibtm-footer-text">Bairro da Sommershield, Maputo</p>
          <p className="ibtm-footer-text">+258 82 531 0347</p>
          <p className="ibtm-footer-text">info@ibtm.co.mz</p>
        </div>

        {/* 4. Mapa */}
        <div className="ibtm-footer-col">
          <span className="ibtm-footer-heading">{t("footer.locationHeading")}</span>
          <div className="ibtm-footer-map" ref={mapRef}>
            <iframe
              key={mapWidth}
              src={MAP_EMBED_URL}
              title="Localização da IBTM"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>

      <p className="ibtm-footer-copy">© {new Date().getFullYear()} IBTM. {t("footer.rightsReserved")}</p>
    </footer>
  );
}
