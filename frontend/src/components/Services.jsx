import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";

import useReveal, { revealClass } from "../hooks/useReveal";
import { getServicesContent } from "../api/services";
import { resolveServiceIcon } from "../config/serviceIcons";

// Mesmo texto/lista que estavam directamente aqui antes — serve de
// valor por omissão enquanto o backend não responde (ou se falhar).
const DEFAULT_CONTENT = {
  eyebrow: "O que fazemos",
  title: "Nossos Serviços",
  items: [
    { id: "d1", icon: "users", label: "Integração de soluções centradas ao cliente" },
    { id: "d2", icon: "monitor-cog", label: "Suporte na aplicação" },
    { id: "d3", icon: "database", label: "Gestão da base de dados" },
    { id: "d4", icon: "headset", label: "Helpdesk" },
    { id: "d5", icon: "shield", label: "Maior eficiência e segurança nas operações" },
    { id: "d6", icon: "workflow", label: "Digitalização e Automação de processos financeiros" },
    { id: "d7", icon: "landmark", label: "Implementação do Sistema T24" },
    { id: "d8", icon: "network", label: "Integração entre sistemas" },
    { id: "d9", icon: "calendar-check", label: "Close of the Business (COB)" },
    { id: "d10", icon: "wrench", label: "Manutenção Preventiva/Correctiva" },
  ],
};

const PAGE_SIZE = 4;

export default function Services() {
  const { t } = useTranslation();
  const [headRef, headVisible] = useReveal();
  const [gridRef, gridVisible] = useReveal();
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [page, setPage] = useState(0);

  useEffect(() => {
    getServicesContent()
      .then((data) => setContent(data))
      .catch(() => {
        // Backend indisponível — fica com a lista por omissão.
      });
  }, []);

  const items = content.items;
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const pageItems = items.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const goPrev = () => setPage((p) => (p - 1 + pageCount) % pageCount);
  const goNext = () => setPage((p) => (p + 1) % pageCount);

  return (
    <section className="ibtm-services" id="servicos">
      <div className="ibtm-services-hero">
        <div ref={headRef} className={revealClass("ibtm-services-head", headVisible)}>
          <p className="ibtm-section-eyebrow">{content.eyebrow}</p>
          <h2 className="ibtm-section-title">{content.title}</h2>
        </div>

        <div ref={gridRef} className={revealClass("ibtm-services-carousel", gridVisible)}>
          <button
            type="button"
            className="ibtm-services-arrow ibtm-services-arrow-left"
            onClick={goPrev}
            aria-label={t("services.prevAria")}
          >
            <ChevronLeft size={20} />
          </button>

          <div className="ibtm-services-grid">
            {pageItems.map((service, index) => {
              const Icon = resolveServiceIcon(service.icon, index);
              return (
                <div key={service.id} className="ibtm-service-card">
                  <span className="ibtm-service-icon">
                    <Icon size={18} />
                  </span>
                  <p>{service.label}</p>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="ibtm-services-arrow ibtm-services-arrow-right"
            onClick={goNext}
            aria-label={t("services.nextAria")}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="ibtm-services-dots" aria-hidden="true">
        {Array.from({ length: pageCount }).map((_, index) => (
          <span
            key={index}
            className={`ibtm-services-dot ${index === page ? "ibtm-is-active" : ""}`}
          />
        ))}
      </div>
    </section>
  );
}
