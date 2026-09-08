import React from 'react';
import { motion } from 'motion/react';

/*
    Feixe de partículas holográficas que sobe do ecrã até aos
    cartões — portado do protótipo standalone (Google AI Studio).
    Convertido de Tailwind para classes próprias, prefixadas "kr-"
    (ver kukura-realtime.css), porque este projecto nunca usou
    Tailwind — nunca instalado só para isto, mesmo princípio de
    isolamento já usado no resto do sistema (ex: Intro.jsx).
*/
export default function HoloParticles({
  glowEnabled = true,
  intensity = 1,
}) {
  const particles = [
    { id: 1, x: -90, y: -40, z: 60, size: 4, delay: 0, duration: 3.8 },
    { id: 2, x: -45, y: -90, z: 90, size: 5, delay: 0.6, duration: 4.4 },
    { id: 3, x: 0, y: -120, z: 120, size: 6, delay: 1.2, duration: 3.5 },
    { id: 4, x: 50, y: -80, z: 80, size: 4.5, delay: 0.3, duration: 4.8 },
    { id: 5, x: 95, y: -45, z: 70, size: 5.5, delay: 1.6, duration: 4.1 },
    { id: 6, x: -130, y: 30, z: 50, size: 3.5, delay: 0.9, duration: 5.2 },
    { id: 7, x: 130, y: 30, z: 50, size: 3.5, delay: 1.4, duration: 5.0 },
    { id: 8, x: -20, y: -50, z: 110, size: 4, delay: 0.2, duration: 3.9 },
    { id: 9, x: 30, y: -65, z: 100, size: 5, delay: 1.8, duration: 4.3 },
    { id: 10, x: -70, y: -100, z: 85, size: 4, delay: 1.0, duration: 4.6 },
    { id: 11, x: 70, y: -100, z: 85, size: 4, delay: 0.7, duration: 4.5 },
  ];

  return (
    <div className="kr-particles-root" style={{ transformStyle: 'preserve-3d' }}>
      <div className="kr-particles-beam" style={{ transform: 'translateZ(40px) rotateX(-20deg)' }} />

      <div className="kr-particles-column kr-particles-column-center" style={{ transform: 'translateZ(70px) translateY(-50px)' }} />
      <div className="kr-particles-column kr-particles-column-left" style={{ transform: 'translateZ(50px) translateY(-40px)' }} />
      <div className="kr-particles-column kr-particles-column-right" style={{ transform: 'translateZ(50px) translateY(-40px)' }} />

      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="kr-particle-dot"
          style={{
            width: `${p.size}px`,
            height: `${p.size}px`,
            left: `calc(50% + ${p.x}px)`,
            top: `calc(50% + ${p.y}px)`,
            boxShadow: glowEnabled ? `0 0 10px 2px rgba(34, 211, 238, 0.8)` : 'none',
          }}
          animate={{
            y: [0, -22 * intensity, 0],
            x: [0, (p.id % 2 === 0 ? 8 : -8) * intensity, 0],
            z: [p.z, p.z + 30 * intensity, p.z],
            opacity: [0.35, 0.95, 0.35],
            scale: [0.9, 1.3, 0.9],
          }}
          transition={{
            duration: p.duration / Math.max(0.5, intensity),
            repeat: Infinity,
            ease: 'easeInOut',
            delay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
