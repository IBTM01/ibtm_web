import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import HoloCard from './HoloCard';
import HoloHudReactor from './HoloHudReactor';
import HoloParticles from './HoloParticles';
import kukuraLogo from '../../../assets/kukura.png';
import logo from '../../../assets/ibtm-logo.png';

const dotColorMap = {
  emerald: '#10b981',
  sky: '#38bdf8',
  amber: '#f59e0b',
  indigo: '#818cf8',
  rose: '#f43f5e',
};

export default function KukuraMonitor({
  viewMode = 'top-down',
  events,
  cards,
  floatIntensity,
  layerSeparation,
  hudSpeed = 1,
  glassShineEnabled,
  glowEnabled,
  particlesEnabled = true,
  onCardClick,
  selectedCardId,
  cardPulseTriggers,
  latestEventId,
  animationKey = 0,
  onReactorClick,
}) {
  const formattedDate = useMemo(() => {
    const now = new Date();
    const weekday = now.toLocaleDateString('pt-MZ', { weekday: 'long' });
    const day = now.getDate();
    const month = now.toLocaleDateString('pt-MZ', { month: 'short' });
    const year = now.getFullYear();
    const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
    return `${capitalizedWeekday}, ${day} ${month} ${year}`;
  }, []);

  return (
    <div className="kr-monitor-root">
      <motion.div className="kr-monitor-inner" style={{ transformStyle: 'preserve-3d' }}>
        {particlesEnabled && <HoloParticles glowEnabled={glowEnabled} intensity={floatIntensity} />}

        <div className="kr-monitor-cards-layer">
          {cards.map((card, idx) => (
            <HoloCard
              key={card.id}
              index={idx}
              card={card}
              floatIntensity={floatIntensity}
              layerSeparation={layerSeparation}
              isSelected={selectedCardId === card.id}
              pulseTrigger={cardPulseTriggers[card.id] || 0}
              animationKey={animationKey}
              onClick={() => onCardClick(card)}
            />
          ))}
        </div>

        <motion.div
          className="kr-screen-frame"
          style={{
            transformStyle: 'preserve-3d',
            boxShadow: `
              0 30px 60px -15px rgba(15, 23, 42, 0.35),
              0 12px 25px -10px rgba(15, 23, 42, 0.2),
              0 0 0 1px rgba(255, 255, 255, 0.95) inset,
              0 2px 6px rgba(255, 255, 255, 0.8) inset
            `,
          }}
          animate={{ rotateX: viewMode === 'top-down' ? 8 : 38 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <div className="kr-screen-glass kr-anim-scanlines">
            {glowEnabled && <div className="kr-screen-glow" />}

            {glassShineEnabled && (
              <div className="kr-screen-shine-wrap">
                <div className="kr-screen-shine kr-anim-glass-shine" />
              </div>
            )}

            <div className="kr-screen-header">
              <div className="kr-screen-header-left">
                <div className="kr-screen-dots">
                  <span className="kr-screen-dot kr-screen-dot-red" />
                  <span className="kr-screen-dot kr-screen-dot-yellow" />
                  <span className="kr-screen-dot kr-screen-dot-green" />
                </div>

                <div className="kr-screen-brand">
                  <img src={kukuraLogo} alt="Kukura Microfinanças" className="kr-screen-brand-logo" />
                  <span className="kr-screen-brand-title">
                    <span className="kr-screen-brand-title-accent">Actividade</span>
                  </span>
                </div>
              </div>

              <div className="kr-screen-header-right">
                <span className="kr-screen-date">{formattedDate}</span>
                <div className="kr-screen-live-pill">
                  <span className="kr-screen-live-dot kr-anim-pulse" />
                  <span className="kr-screen-live-text">LIVE FEED</span>
                </div>
              </div>
            </div>

            <div className="kr-screen-center">
              <HoloHudReactor
                hudSpeed={hudSpeed}
                glowEnabled={glowEnabled}
                pulseTrigger={cardPulseTriggers['reactor'] || 0}
                onReactorClick={onReactorClick}
              />
            </div>

            <div className="kr-screen-log">
              <div className="kr-screen-log-header">
                <span>[AUDIT_STREAM]</span>
                <span className="kr-screen-log-header-sub">SEC-LOG</span>
              </div>

              <AnimatePresence initial={true}>
                {events.slice(0, 5).map((item, idx) => {
                  const isHighlighted = item.id === latestEventId;
                  const eventStaggerDelay = 0.15 + idx * 0.25;

                  return (
                    <motion.div
                      key={`${item.id}-${animationKey}`}
                      layout
                      initial={{ opacity: 0, x: -25, scale: 0.94 }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        scale: 1,
                        backgroundColor: isHighlighted ? 'rgba(34, 211, 238, 0.18)' : 'rgba(15, 23, 42, 0.65)',
                      }}
                      exit={{ opacity: 0, x: 25, scale: 0.9 }}
                      transition={{
                        duration: 0.4,
                        delay: item.isNew ? 0 : eventStaggerDelay,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`kr-screen-log-row ${isHighlighted ? 'kr-screen-log-row-highlighted' : ''}`}
                    >
                      <div className="kr-screen-log-row-left">
                        <span className="kr-screen-log-dot" style={{ background: dotColorMap[item.dotColor] }} />
                        <p className="kr-screen-log-text">
                          <span className="kr-screen-log-actor">{item.actor}</span>{' '}
                          <span className="kr-screen-log-action">{item.action}</span>{' '}
                          <span className="kr-screen-log-target">{item.target}</span>
                        </p>
                      </div>
                      <span className="kr-screen-log-time">{item.relativeTime}</span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            <div className="kr-screen-footer">
              <div className="kr-screen-footer-left">
                <span className="kr-screen-footer-dot kr-anim-ping" />
                <span className="kr-screen-footer-text">KUKURA SYSTEM LIVE AUDIT</span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        className="kr-pedestal"
        animate={{ z: layerSeparation > 1 ? -40 * (layerSeparation - 1) : 0 }}
        transition={{ duration: 0.4 }}
      >
        <div
          className="kr-pedestal-column"
          style={{ boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.9) inset' }}
        >
          <div className="kr-pedestal-strip" />
          <div className="kr-pedestal-brand">
            <span>KUKURA</span>
            <span>PODIUM</span>
            <span>-</span>
            <img src={logo} alt="IBTM" style={{ width: '42px', height: 'auto' }} />
          </div>
          <div className="kr-pedestal-strip" />
        </div>

        <div
          className="kr-pedestal-base"
          style={{ boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.95) inset' }}
        />

        <div
          className="kr-pedestal-shadow"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.35) 0%, rgba(15, 23, 42, 0.12) 50%, transparent 80%)',
          }}
        />
      </motion.div>
    </div>
  );
}
