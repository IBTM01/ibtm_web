import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Send } from "lucide-react";

import "./Welcome.css";
import typingVideo from "../../assets/typing.mp4";
import ibtmLogo from "../../assets/ibtm-logo.png";
import LanguageSwitch from "../LanguageSwitch";

const WIPE_DURATION_MS = 700;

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

  const titleLetters = resolvedTitle.split("");

  const navigate = useNavigate();
  const btnRef = useRef(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const [origin, setOrigin] = useState({ x: "50%", y: "50%" });

  function handleExplore(event) {
    const wantsNewTab =
      event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (wantsNewTab || isLeaving) return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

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

      <div
        className="ibtm-welcome-wipe"
        style={{ "--ox": origin.x, "--oy": origin.y }}
        aria-hidden="true"
      />
    </section>
  );
}