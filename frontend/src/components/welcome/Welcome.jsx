import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Send } from "lucide-react";

import "./Welcome.css";
import typingVideo from "../../assets/typing.mp4";
import ibtmLogo from "../../assets/ibtm-logo.png";
import LanguageSwitch from "../LanguageSwitch";

// Duração da animação de saída (tem de bater certo com o
// keyframe "ibtm-wipe-in" definido em Welcome.css).
const WIPE_DURATION_MS = 700;

/*
    WELCOME — página introdutória, standalone (rota "/"), tal como a
    página de Login. Não tem Header nem Footer do site — é só esta
    tela; ao clicar "Explore", navega para o site principal ("/home").

    Réplica do mockup fornecido: logo + marca no topo, título
    "Welcome", botão "Explore", nota de agradecimento em baixo à
    esquerda, e à direita um enquadramento de media (vídeo por
    omissão, mas troca-se facilmente para imagem — ver props abaixo).

    Props:
    - mediaType: "video" (omissão) ou "image"
    - mediaSrc: caminho do ficheiro a mostrar (por omissão, o vídeo
      fornecido). Para usar uma imagem, passar mediaType="image" e
      mediaSrc={aImportada}.
    - eyebrow: texto ao lado do logo, no topo ("Infobanking
      Tecnologia Moçambique" por omissão)
    - title: título grande ("Welcome" por omissão)
    - note: texto do parágrafo de baixo
    - exploreTo: rota para onde o botão "Explore" navega — por
      omissão "/home" (o site principal)
*/
export default function Welcome({
  mediaType = "video",
  mediaSrc = typingVideo,
  eyebrow,
  title,
  note,
  exploreTo = "/home",
}) {
  const { t } = useTranslation();
  const resolvedEyebrow = eyebrow ?? t("welcome.eyebrow");
  const resolvedTitle = title ?? t("welcome.title");
  const resolvedNote = note ?? t("welcome.note");

  // Cada letra vira um <span> próprio para a animação "stagger"
  // (entram uma a uma, com um pequeno atraso entre elas) — troca a
  // animação de "escrever" (typewriter) por um efeito mais suave.
  // Espaços viram \u00A0 para não colapsarem dentro dos spans.
  const titleLetters = resolvedTitle.split("");

  const navigate = useNavigate();
  const btnRef = useRef(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const [origin, setOrigin] = useState({ x: "50%", y: "50%" });

  // Ao clicar "Explore": em vez de saltar logo para "/home" (efeito
  // seco de "next"), fazemos um wipe circular que nasce no próprio
  // botão e cresce até cobrir o ecrã — só aí é que navegamos.
  // Respeita cliques com modificador (abrir em separador novo, etc.)
  // e a preferência do sistema por "menos movimento".
  function handleExplore(event) {
    const wantsNewTab =
      event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (wantsNewTab || isLeaving) return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return; // deixa o <Link> navegar normalmente

    event.preventDefault();

    const rect = btnRef.current?.getBoundingClientRect();
    if (rect) {
      setOrigin({ x: `${rect.left + rect.width / 2}px`, y: `${rect.top + rect.height / 2}px` });
    }
    setIsLeaving(true);
    window.setTimeout(() => navigate(exploreTo), WIPE_DURATION_MS);
  }

  return (
    <section className={`ibtm-welcome${isLeaving ? " is-leaving" : ""}`}>
      <div className="ibtm-welcome-logo-badge">
        <img src={ibtmLogo} alt="IBTM" className="ibtm-welcome-logo" />
      </div>

      <LanguageSwitch className="ibtm-welcome-lang" />

      <div className="ibtm-welcome-inner">
        <div className="ibtm-welcome-text">
          <div className="ibtm-welcome-brand">{resolvedEyebrow}</div>

          <h1 className="ibtm-welcome-title" aria-label={resolvedTitle}>
            {titleLetters.map((letter, index) => (
              <span
                key={`${letter}-${index}`}
                className="ibtm-welcome-title-letter"
                style={{ animationDelay: `${0.3 + index * 0.045}s` }}
                aria-hidden="true"
              >
                {letter === " " ? "\u00A0" : letter}
              </span>
            ))}
          </h1>

          <Link
            to={exploreTo}
            ref={btnRef}
            onClick={handleExplore}
            className="ibtm-welcome-btn"
          >
            {t("welcome.explore")}
          </Link>

          <div className="ibtm-welcome-note">
            <div className="ibtm-welcome-note-card">
              <p>{resolvedNote}</p>
            </div>
          </div>
        </div>

        <div className="ibtm-welcome-media">
          <span className="ibtm-welcome-arrow" aria-hidden="true">
            <Send size={20} strokeWidth={2.2} />
          </span>

          <div className="ibtm-welcome-media-stack">
            <div className="ibtm-welcome-media-peek" aria-hidden="true" />

            <div className="ibtm-welcome-media-frame">
              {mediaType === "video" ? (
                <video
                  className="ibtm-welcome-media-el"
                  src={mediaSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                />
              ) : (
                <img className="ibtm-welcome-media-el" src={mediaSrc} alt="" />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="ibtm-welcome-tags">
        {[t("welcome.tag1"), t("welcome.tag2"), t("welcome.tag3")].map((word) => (
          <span key={word} className="ibtm-welcome-tag">
            <span className="ibtm-welcome-tag-dot" aria-hidden="true" />
            {word}
          </span>
        ))}
      </div>

      {/* Wipe circular que nasce no botão "Explore" e cresce até
          cobrir o ecrã antes de navegarmos para "/home". */}
      <div
        className="ibtm-welcome-wipe"
        style={{ "--ox": origin.x, "--oy": origin.y }}
        aria-hidden="true"
      />
    </section>
  );
}