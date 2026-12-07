import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Download } from "lucide-react";

import Footer from "../components/Footer";
import LanguageSwitch from "../components/LanguageSwitch";
import useReveal, { revealClass } from "../hooks/useReveal";
import { getFiles, fileDownloadUrl } from "../api/files";
import { useLocalized } from "../i18n/localized";
import { resolveFileIcon } from "../config/fileIcons";
import ibtmLogo from "../assets/ibtm-logo.png";
import "../components/cards/cards.css";
import "../components/files/files.css";

export default function Files() {
  const { t } = useTranslation();
  const L = useLocalized();
  const [headRef, headVisible] = useReveal();
  const [gridRef, gridVisible] = useReveal();
  const [files, setFiles] = useState([]);

  useEffect(() => {
    getFiles()
      .then((data) => setFiles(data))
      .catch(() => {
      });
  }, []);

  return (
    <div className="ibtm-page ibtm-files-page">
      <header className="ibtm-nav">
        <div className="ibtm-nav-inner">
          <Link to="/home" className="ibtm-nav-brand">
            <img src={ibtmLogo} alt="IBTM" className="ibtm-nav-logo" />
          </Link>
          <div className="ibtm-files-nav-spacer" />
          <div className="ibtm-nav-end">
            <LanguageSwitch />
          </div>
        </div>
      </header>

      <section className="ibtm-files-section" id="ficheiros">
        <div ref={headRef} className={revealClass("ibtm-files-head", headVisible)}>
          <p className="ibtm-section-eyebrow">{t("files.eyebrow")}</p>
          <h1 className="ibtm-section-title">{t("files.title")}</h1>
        </div>

        <div ref={gridRef} className={revealClass("", gridVisible)}>
          {files.length === 0 ? (
            <div className="ibtm-files-empty">{t("files.empty")}</div>
          ) : (
            <div className="ibtm-files-grid">
              {files.map((file) => {
                const { Icon, color } = resolveFileIcon(file.originalName);
                return (
                  <div key={file.id} className="neumorph-card neumorph-raised ibtm-file-card">
                    <div className="card-icon-box icon-raised">
                      <Icon size={22} color={color} strokeWidth={2.2} />
                    </div>

                    <h3 className="card-title">{L(file, "title")}</h3>
                    <p className="card-description">{L(file, "description")}</p>

                    <a
                      href={fileDownloadUrl(file.id)}
                      target="_blank"
                      rel="noreferrer"
                      className="ibtm-file-download"
                    >
                      <Download size={15} />
                      {t("files.download")}
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
