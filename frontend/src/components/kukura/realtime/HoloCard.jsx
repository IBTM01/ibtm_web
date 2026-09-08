import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, Banknote, FileText, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';

// Convertido de classes Tailwind (strings) para valores CSS reais,
// aplicados via style inline — mais simples do que gerar uma classe
// CSS por combinação de cor.
const colorThemes = {
  emerald: { border: 'rgba(52, 211, 153, 0.7)', ring: '#10b981', badgeBg: 'rgba(16, 185, 129, 0.2)', badgeText: '#6ee7b7', badgeBorder: 'rgba(16, 185, 129, 0.4)', iconBg: 'rgba(16, 185, 129, 0.2)', iconText: '#6ee7b7' },
  sky: { border: 'rgba(34, 211, 238, 0.8)', ring: '#38bdf8', badgeBg: 'rgba(6, 182, 212, 0.2)', badgeText: '#67e8f9', badgeBorder: 'rgba(6, 182, 212, 0.4)', iconBg: 'rgba(6, 182, 212, 0.2)', iconText: '#67e8f9' },
  cyan: { border: 'rgba(103, 232, 249, 0.9)', ring: '#22d3ee', badgeBg: 'rgba(34, 211, 238, 0.25)', badgeText: '#a5f3fc', badgeBorder: 'rgba(34, 211, 238, 0.5)', iconBg: 'rgba(34, 211, 238, 0.2)', iconText: '#a5f3fc' },
  amber: { border: 'rgba(251, 191, 36, 0.7)', ring: '#f59e0b', badgeBg: 'rgba(245, 158, 11, 0.2)', badgeText: '#fcd34d', badgeBorder: 'rgba(245, 158, 11, 0.4)', iconBg: 'rgba(245, 158, 11, 0.2)', iconText: '#fcd34d' },
  indigo: { border: 'rgba(129, 140, 248, 0.7)', ring: '#818cf8', badgeBg: 'rgba(99, 102, 241, 0.2)', badgeText: '#a5b4fc', badgeBorder: 'rgba(99, 102, 241, 0.4)', iconBg: 'rgba(99, 102, 241, 0.2)', iconText: '#a5b4fc' },
};

const centerOffsets = {
  'top-left': { x: 160, y: 110, z: -60 },
  'top-right': { x: -160, y: 110, z: -60 },
  'bottom-left': { x: 150, y: -90, z: -60 },
  'bottom-right': { x: -150, y: -90, z: -60 },
  'center-top': { x: 0, y: 90, z: -70 },
};

export default function HoloCard({
  card,
  index,
  floatIntensity,
  layerSeparation,
  isSelected = false,
  onClick,
  pulseTrigger = 0,
  animationKey = 0,
}) {
  const theme = colorThemes[card.color] || colorThemes.cyan;
  const [hasSettled, setHasSettled] = useState(false);

  const entranceDelay = 0.25 + index * 0.22;
  const initialOffset = centerOffsets[card.position] || { x: 0, y: 0, z: 0 };
  const computedZ = card.depthZ * layerSeparation;
  const yOffset = card.floatYRange[1] * floatIntensity;

  useEffect(() => {
    setHasSettled(false);
    const timer = setTimeout(() => setHasSettled(true), (entranceDelay + 0.8) * 1000);
    return () => clearTimeout(timer);
  }, [animationKey, entranceDelay]);

  const getIcon = () => {
    switch (card.title) {
      case 'Clientes':
        return <Users className="kr-card-icon-svg" />;
      case 'Empréstimos':
        return <Banknote className="kr-card-icon-svg" />;
      case 'Relatório':
        return <FileText className="kr-card-icon-svg" />;
      case 'Aprovação':
        return <ShieldCheck className="kr-card-icon-svg" />;
      default:
        return <Sparkles className="kr-card-icon-svg" />;
    }
  };

  return (
    <motion.div
      key={`${card.id}-${animationKey}`}
      className={`kr-card-anchor kr-card-pos-${card.position}`}
      style={{ transformStyle: 'preserve-3d' }}
      initial={{
        opacity: 0,
        scale: 0.2,
        x: initialOffset.x,
        y: initialOffset.y,
        z: initialOffset.z,
        rotateZ: index % 2 === 0 ? -12 : 12,
      }}
      animate={
        hasSettled
          ? {
              opacity: 1,
              scale: 1,
              x: 0,
              y: floatIntensity > 0 ? [-yOffset, yOffset, -yOffset] : 0,
              z: computedZ,
              rotateZ: floatIntensity > 0 ? [-0.6, 0.6, -0.6] : 0,
            }
          : { opacity: 1, scale: [0.2, 1.08, 1], x: 0, y: 0, z: computedZ, rotateZ: 0 }
      }
      transition={
        hasSettled
          ? {
              y: { duration: card.floatDuration, repeat: Infinity, ease: 'easeInOut', delay: card.floatDelay },
              rotateZ: { duration: card.floatDuration * 1.2, repeat: Infinity, ease: 'easeInOut', delay: card.floatDelay + 0.3 },
              z: { duration: 0.4, ease: 'easeOut' },
            }
          : { duration: 0.75, delay: entranceDelay, ease: [0.16, 1, 0.3, 1] }
      }
      whileHover={{ scale: 1.06, z: computedZ + 30, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
    >
      <div
        className={`kr-card-body ${isSelected ? 'kr-card-body-selected' : ''}`}
        style={{
          borderColor: theme.border,
          boxShadow: `
            0 12px 24px -6px rgba(0, 0, 0, 0.5),
            0 0 16px rgba(34, 211, 238, 0.22),
            inset 0 0 10px rgba(34, 211, 238, 0.12),
            inset 0 1px 1px rgba(255, 255, 255, 0.5)
          `,
        }}
      >
        <span className="kr-card-corner kr-card-corner-tl">⌜</span>
        <span className="kr-card-corner kr-card-corner-tr">⌝</span>
        <span className="kr-card-corner kr-card-corner-bl">⌞</span>
        <span className="kr-card-corner kr-card-corner-br">⌟</span>

        {pulseTrigger > 0 && (
          <motion.div
            key={pulseTrigger}
            className="kr-card-pulse"
            initial={{ opacity: 0.9, scale: 1 }}
            animate={{ opacity: 0, scale: 1.25 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            style={{ borderColor: theme.ring }}
          />
        )}

        <div className="kr-card-header">
          <div className="kr-card-header-left">
            <div className="kr-card-icon" style={{ background: theme.iconBg, color: theme.iconText }}>
              {getIcon()}
            </div>
            <span className="kr-card-title">{card.title}</span>
          </div>

          {card.badge && (
            <span
              className="kr-card-badge"
              style={{ background: theme.badgeBg, color: theme.badgeText, borderColor: theme.badgeBorder }}
            >
              {card.badge}
            </span>
          )}
        </div>

        <div className="kr-card-content">
          <div className="kr-card-value-wrap">
            <div className="kr-card-value">
              <span>{card.value || 'Activo'}</span>
              {card.title === 'Aprovação' && <CheckCircle2 className="kr-card-check-icon" />}
            </div>
            <p className="kr-card-subtitle">{card.subtitle}</p>
          </div>

          <div className="kr-card-sparkline">
            <div className="kr-card-bar kr-card-bar-1" />
            <div className="kr-card-bar kr-card-bar-2" />
            <div className="kr-card-bar kr-card-bar-3" />
            <div className="kr-card-bar kr-card-bar-4" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
