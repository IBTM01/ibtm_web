import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

export default function HoloHudReactor({
  hudSpeed = 1,
  glowEnabled = true,
  pulseTrigger = 0,
  onReactorClick,
}) {
  const [eqHeights, setEqHeights] = useState([
    45, 75, 60, 90, 30, 85, 55, 100, 65, 40, 80, 50, 95, 70, 35, 60,
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setEqHeights((prev) =>
        prev.map(() => Math.floor(Math.random() * 75) + 25)
      );
    }, 180);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="kr-reactor-root" style={{ transformStyle: 'preserve-3d' }}>
      {pulseTrigger > 0 && (
        <>
          <motion.div
            key={`shockwave-1-${pulseTrigger}`}
            className="kr-reactor-shockwave kr-reactor-shockwave-1"
            initial={{ scale: 0.4, opacity: 1 }}
            animate={{ scale: 2.8, opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            style={{ boxShadow: '0 0 35px rgba(34, 211, 238, 0.85)' }}
          />
          <motion.div
            key={`shockwave-2-${pulseTrigger}`}
            className="kr-reactor-shockwave kr-reactor-shockwave-2"
            initial={{ scale: 0.35, opacity: 0.9 }}
            animate={{ scale: 2.3, opacity: 0 }}
            transition={{ duration: 1.3, delay: 0.18, ease: 'easeOut' }}
            style={{ boxShadow: '0 0 25px rgba(45, 212, 191, 0.75)' }}
          />
        </>
      )}

      <div onClick={onReactorClick} className="kr-reactor-core-wrap" title="Clique para emitir impulso quântico no HUD">
        {glowEnabled && <div className="kr-reactor-backglow" />}

        <div className="kr-reactor-ring kr-reactor-ring-outer kr-anim-hud-cw" style={{ animationDuration: `${28 / hudSpeed}s` }}>
          <svg className="kr-reactor-svg" viewBox="0 0 240 240">
            <line x1="120" y1="2" x2="120" y2="14" stroke="#22d3ee" strokeWidth="2" strokeOpacity="0.8" />
            <line x1="120" y1="226" x2="120" y2="238" stroke="#22d3ee" strokeWidth="2" strokeOpacity="0.8" />
            <line x1="2" y1="120" x2="14" y2="120" stroke="#22d3ee" strokeWidth="2" strokeOpacity="0.8" />
            <line x1="226" y1="120" x2="238" y2="120" stroke="#22d3ee" strokeWidth="2" strokeOpacity="0.8" />

            <text x="120" y="24" fill="#67e8f9" fontSize="6" textAnchor="middle" fontFamily="monospace" opacity="0.8">00°</text>
            <text x="216" y="123" fill="#67e8f9" fontSize="6" textAnchor="middle" fontFamily="monospace" opacity="0.8">90°</text>
            <text x="120" y="222" fill="#67e8f9" fontSize="6" textAnchor="middle" fontFamily="monospace" opacity="0.8">180°</text>
            <text x="24" y="123" fill="#67e8f9" fontSize="6" textAnchor="middle" fontFamily="monospace" opacity="0.8">270°</text>

            {Array.from({ length: 24 }).map((_, i) => (
              <line
                key={i}
                x1="120"
                y1="8"
                x2="120"
                y2={i % 6 === 0 ? '16' : '12'}
                stroke="#38bdf8"
                strokeWidth={i % 6 === 0 ? '1.5' : '0.75'}
                strokeOpacity={i % 6 === 0 ? '0.9' : '0.4'}
                transform={`rotate(${i * 15} 120 120)`}
              />
            ))}
          </svg>
        </div>

        <div
          className="kr-reactor-ring kr-reactor-ring-dashed kr-anim-hud-ccw"
          style={{ animationDuration: `${18 / hudSpeed}s` }}
        />

        <div
          className="kr-reactor-ring kr-reactor-ring-bracket kr-anim-hud-cw"
          style={{
            animationDuration: `${12 / hudSpeed}s`,
            filter: glowEnabled ? 'drop-shadow(0 0 6px rgba(34, 211, 238, 0.8))' : 'none',
          }}
        />

        <div className="kr-reactor-ring kr-reactor-ring-radar kr-anim-radar-sweep" style={{ animationDuration: `${3.5 / hudSpeed}s` }}>
          <div className="kr-reactor-radar-sweep" />
        </div>

        <div className="kr-reactor-ring kr-reactor-ring-dotted" />

        <motion.div
          className="kr-reactor-orb"
          animate={{
            scale: [1, 1.06, 1],
            boxShadow: [
              '0 0 15px rgba(34, 211, 238, 0.5), inset 0 0 12px rgba(255, 255, 255, 0.6)',
              '0 0 30px rgba(34, 211, 238, 0.9), inset 0 0 20px rgba(255, 255, 255, 0.9)',
              '0 0 15px rgba(34, 211, 238, 0.5), inset 0 0 12px rgba(255, 255, 255, 0.6)',
            ],
          }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="kr-reactor-glyph">
            <span className="kr-reactor-glyph-title">KUKURA</span>
            <span className="kr-reactor-glyph-sub">CORE-3D</span>
          </div>

          <div className="kr-reactor-electron-ring kr-anim-hud-fast" style={{ animationDuration: `${4 / hudSpeed}s` }}>
            <div className="kr-reactor-electron" />
          </div>
        </motion.div>

        <div className="kr-reactor-tag">
          <span className="kr-reactor-tag-dot kr-anim-pulse" />
          <span>HUD ACTIVE • 100%</span>
        </div>
      </div>

      <div className="kr-reactor-eq">
        <div className="kr-reactor-eq-label">
          <span className="kr-reactor-eq-label-title">EQ_SPECTRUM</span>
          <span className="kr-reactor-eq-label-sub">44.1 kHz</span>
        </div>
        {eqHeights.map((h, idx) => (
          <div
            key={idx}
            className="kr-reactor-eq-bar"
            style={{ height: `${(h / 100) * 26}px`, opacity: 0.75 + (idx % 3) * 0.1 }}
          />
        ))}
      </div>

      <div className="kr-reactor-gauges">
        <div className="kr-reactor-gauge">
          <div className="kr-reactor-gauge-ring">
            <svg className="kr-reactor-gauge-svg" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="14" fill="none" stroke="#1e293b" strokeWidth="3" />
              <circle cx="18" cy="18" r="14" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="88, 100" strokeLinecap="round" />
            </svg>
            <span className="kr-reactor-gauge-value kr-reactor-gauge-value-sky">98%</span>
          </div>
          <span className="kr-reactor-gauge-label">SISTEMA</span>
        </div>

        <div className="kr-reactor-gauge">
          <div className="kr-reactor-gauge-ring">
            <svg className="kr-reactor-gauge-svg" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="14" fill="none" stroke="#1e293b" strokeWidth="3" />
              <circle cx="18" cy="18" r="14" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="94, 100" strokeLinecap="round" />
            </svg>
            <span className="kr-reactor-gauge-value kr-reactor-gauge-value-emerald">100%</span>
          </div>
          <span className="kr-reactor-gauge-label">AUDITORIA</span>
        </div>
      </div>
    </div>
  );
}
