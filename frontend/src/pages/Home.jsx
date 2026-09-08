import Header from "../components/Header";
import Footer from "../components/Footer";
import About from "../components/About";
import Values from "../components/Values";
import Objectives from "../components/Objectives";
import WhyChooseUs from "../components/WhyChooseUs";
import Services from "../components/Services";
import Team from "../components/Team";
import Gallery from "../components/Gallery";
import Contact from "../components/Contact";
import { MozambiqueNetworkMap } from "../components/mozambique/MozambiqueNetworkMap";
import DynamicBlocks from "../components/DynamicBlocks";
import CountUp from "../components/CountUp";
import useReveal from "../hooks/useReveal";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getSiteSettings, trackVisit } from "../api/settings";
import heroBackground from "../assets/tea-cup.jpg";

/*
    PÁGINA PRINCIPAL DO SITE — IBTM (Infobanking Tecnologia
    Moçambique). Estrutura e animações portadas do Intro.jsx do
    Microcrédito — só o conteúdo é que é novo, extraído do site
    institucional antigo (WordPress) e condensado para não ficar
    repetitivo.

    - Cabeçalho, rodapé e cada secção grande vivem no seu próprio
      componente (components/) — Home.jsx só os encadeia por ordem.
    - Sem tradução por agora (i18next fica para o fim do projecto,
      combinado) — todo o texto está directo, em português.
*/
export default function Home() {
  const { t } = useTranslation();
  const [heroRef] = useReveal();
  const [showWave, setShowWave] = useState(false);

  useEffect(() => {
    getSiteSettings()
      .then((data) => setShowWave(data.heroShowWave))
      .catch(() => {
        // Backend indisponível — fica desligada, tal como estava
        // antes desta definição existir.
      });
  }, []);

  // Uma vez por carregamento da página — soma 1 à contagem de
  // visitas que aparece na Visão Geral da Administração. Não
  // bloqueia nada nem mostra erro se falhar.
  useEffect(() => {
    trackVisit();
  }, []);

  return (
    <div className="ibtm-page" id="home">
      <Header />

      {/* ============ HERO ============ */}
      <section className="ibtm-hero" ref={heroRef} style={{ backgroundImage: `url(${heroBackground})` }}>
        <div className="ibtm-hero-overlay" aria-hidden="true" />

        <div className="ibtm-hero-inner">
          <p className="ibtm-hero-eyebrow">{t("home.hero.eyebrow")}</p>

          <div className="ibtm-hero-columns">
            <h1 className="ibtm-hero-title">{t("home.hero.title")}</h1>

            <p className="ibtm-hero-sub">{t("home.hero.subtitle")}</p>
          </div>

          <div className="ibtm-hero-actions">
            <a href="#servicos" className="ibtm-btn ibtm-btn-primary">
              {t("home.hero.seeServices")}
            </a>
            <a href="#contactos" className="ibtm-btn ibtm-btn-ghost">
              {t("home.hero.contactUs")}
            </a>
          </div>
        </div>
      </section>

      {/* ============ TIRA DE VALORES ============ */}
      <section className="ibtm-value-strip">
        <div className="ibtm-value-strip-inner">
          <div className="ibtm-value-item">
            <span className="ibtm-value-num">1ª</span>
            <span className="ibtm-value-label">{t("home.value.firstMover")}</span>
          </div>
          <div className="ibtm-value-divider" aria-hidden="true"></div>
          <div className="ibtm-value-item">
            <span className="ibtm-value-num">24/7</span>
            <span className="ibtm-value-label">{t("home.value.support")}</span>
          </div>
          <div className="ibtm-value-divider" aria-hidden="true"></div>
          <div className="ibtm-value-item">
            <span className="ibtm-value-num">
              <CountUp to={10} suffix="+" />
            </span>
            <span className="ibtm-value-label">{t("home.value.experience")}</span>
          </div>
        </div>
      </section>

      <About />

      <Objectives />
      
      <Values />

      <WhyChooseUs />

      <Services />

      <Team />

      {/* Secções personalizadas, criadas pela Administração
          (Definições -> Geral) — entram sempre aqui, depois da
          Equipa e antes dos Contactos; se não houver nenhuma, este
          componente não desenha nada. */}
      <DynamicBlocks />

      <Gallery />

      <MozambiqueNetworkMap />

      <Contact />

      <Footer showWave={showWave} />
    </div>
  );
}