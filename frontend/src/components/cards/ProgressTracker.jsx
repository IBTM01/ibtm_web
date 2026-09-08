import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

/*
    Linha de progresso por baixo dos cartões — vinda do pacote
    enviado, quase sem alterações (já era genérica). Mede a posição
    real de cada ponto (getBoundingClientRect) para a linha ligar
    exactamente ao centro do primeiro ao último, mesmo que o número
    de cartões mude (a Administração pode adicionar/remover).
*/
export const ProgressTracker = ({ cards, activeId, onSelect, onHover, onLeave }) => {
  const containerRef = useRef(null);
  const dotRefs = useRef([]);
  const [trackBounds, setTrackBounds] = useState({ left: 0, width: 0 });

  useEffect(() => {
    const updateBounds = () => {
      if (!containerRef.current) return;
      const firstDot = dotRefs.current[0];
      const lastDot = dotRefs.current[cards.length - 1];

      if (firstDot && lastDot) {
        const containerRect = containerRef.current.getBoundingClientRect();
        const firstRect = firstDot.getBoundingClientRect();
        const lastRect = lastDot.getBoundingClientRect();

        const firstCenter = firstRect.left + firstRect.width / 2 - containerRect.left;
        const lastCenter = lastRect.left + lastRect.width / 2 - containerRect.left;

        setTrackBounds({
          left: firstCenter,
          width: Math.max(0, lastCenter - firstCenter),
        });
      }
    };

    updateBounds();

    const resizeObserver = new ResizeObserver(() => {
      updateBounds();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    window.addEventListener("resize", updateBounds);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateBounds);
    };
  }, [cards.length]);

  return (
    <div id="progress-tracker-wrapper" ref={containerRef} onMouseLeave={onLeave} className="progress-tracker-container">
      {trackBounds.width > 0 && (
        <div
          className="tracker-track-line"
          style={{
            left: `${trackBounds.left}px`,
            width: `${trackBounds.width}px`,
          }}
        />
      )}

      <div className="tracker-grid" style={{ "--card-count": cards.length }}>
        {cards.map((card, index) => {
          const isActive = card.id === activeId;

          return (
            <div key={card.id} className="tracker-col">
              <button
                type="button"
                ref={(el) => {
                  dotRefs.current[index] = el;
                }}
                id={`progress-node-${card.id}`}
                aria-label={`Seleccionar ${card.title}`}
                onClick={() => onSelect(card.id)}
                onMouseEnter={() => onHover(card.id)}
                className="tracker-node-btn"
              >
                {isActive ? (
                  <motion.div
                    layoutId="active-progress-dot"
                    transition={{ type: "spring", stiffness: 460, damping: 32 }}
                    className="active-halo"
                  >
                    <div className="active-core-dot" />
                  </motion.div>
                ) : (
                  <div className="inactive-dot" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
