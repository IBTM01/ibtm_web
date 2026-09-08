import React, { useEffect, useRef, useCallback } from 'react';

// Configuração por defeito — standalone, não depende de nenhum ficheiro
// types.js externo. Pode passar `config` como prop para sobrepor total
// ou parcialmente estes valores, ex: <WaveCanvas config={{ speed: 1.4 }} />
export const WAVE_CANVAS_DEFAULT_CONFIG = {
  speed: 1.0,
  amplitude: 1.0,
  frequency: 1.0,
  twistStrength: 1.0,
  strandsCount: 22,
  pointsPerStrand: 180,
  baseDotSize: 1.6,
  glowIntensity: 1.0,
  perspective: 700,
  colorScheme: 'cyan', // 'cyan' | 'emerald' | 'electric' | 'violet'
  mouseInteraction: true,
  paused: false,
};

// Fundo animado de partículas em forma de onda 3D (canvas 2D, sem
// dependências externas além do React). Uso:
//
//   <div style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
//     <WaveCanvas />
//     ...restante conteúdo por cima (position: relative; z-index: 1)...
//   </div>
//
// O canvas preenche 100% do contentor pai (position: absolute; inset: 0),
// desenha o seu próprio fundo escuro (gradiente radial) e não bloqueia
// cliques nem precisa de nenhuma classe/estilo externo.
export const WaveCanvas = ({ config = WAVE_CANVAS_DEFAULT_CONFIG }) => {
  const canvasRef = useRef(null);
  const animFrameId = useRef(null);
  const timeRef = useRef(0);
  const mouseRef = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });

  // Color schemes configuration
  const getColorPalette = useCallback(
    (normalizedDepth, ribbonV, u, time) => {
      // normalizedDepth: 0 (far away) to 1 (closest to camera)
      // ribbonV: -1 (one edge) to 1 (other edge)

      // Crest brightness boost
      const crestFactor = Math.pow(Math.max(0, Math.sin(u * Math.PI * 2.2 - time * 0.7)), 2);

      switch (config.colorScheme) {
        case 'emerald': {
          const r = Math.floor(10 + 40 * normalizedDepth);
          const g = Math.floor(140 + 115 * normalizedDepth);
          const b = Math.floor(120 + 80 * normalizedDepth);
          return { r, g, b };
        }
        case 'electric': {
          const r = Math.floor(30 + 100 * normalizedDepth);
          const g = Math.floor(100 + 155 * normalizedDepth);
          const b = Math.floor(220 + 35 * normalizedDepth);
          return { r, g, b };
        }
        case 'violet': {
          const r = Math.floor(140 + 115 * normalizedDepth);
          const g = Math.floor(60 + 100 * normalizedDepth);
          const b = Math.floor(200 + 55 * normalizedDepth);
          return { r, g, b };
        }
        case 'cyan':
        default: {
          const t = Math.max(0, Math.min(1, normalizedDepth * 0.85 + crestFactor * 0.25));
          const r = Math.floor(2 + 60 * t + (ribbonV > 0 ? 20 * ribbonV * t : 0));
          const g = Math.floor(80 + 160 * t);
          const b = Math.floor(140 + 115 * t);
          return { r, g, b };
        }
      }
    },
    [config.colorScheme]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const updateSize = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };

    updateSize();
    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    resizeObserver.observe(canvas);

    // Floating ambient background particles
    const ambientCount = 28;
    const ambientParticles = [];

    ambientParticles.push({
      xRatio: 0.232,
      yRatio: 0.365,
      z: 50,
      baseRadius: 4.2,
      alpha: 0.95,
      speedX: 0.00005,
      speedY: 0.00008,
      pulseOffset: 0,
    });
    ambientParticles.push({
      xRatio: 0.745,
      yRatio: 0.395,
      z: 20,
      baseRadius: 3.2,
      alpha: 0.6,
      speedX: 0.00008,
      speedY: -0.00005,
      pulseOffset: 1.5,
    });
    ambientParticles.push({
      xRatio: 0.815,
      yRatio: 0.355,
      z: 40,
      baseRadius: 4.0,
      alpha: 0.75,
      speedX: -0.00006,
      speedY: 0.00007,
      pulseOffset: 3.0,
    });
    ambientParticles.push({
      xRatio: 0.822,
      yRatio: 0.402,
      z: 10,
      baseRadius: 2.2,
      alpha: 0.45,
      speedX: 0.00004,
      speedY: 0.00006,
      pulseOffset: 4.2,
    });

    for (let i = ambientParticles.length; i < ambientCount; i++) {
      ambientParticles.push({
        xRatio: 0.1 + Math.random() * 0.85,
        yRatio: 0.2 + Math.random() * 0.6,
        z: -100 + Math.random() * 250,
        baseRadius: 0.8 + Math.random() * 2.2,
        alpha: 0.15 + Math.random() * 0.45,
        speedX: (Math.random() - 0.5) * 0.00015,
        speedY: (Math.random() - 0.5) * 0.00015,
        pulseOffset: Math.random() * Math.PI * 2,
      });
    }

    let lastTime = performance.now();

    const render = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!config.paused) {
        timeRef.current += dt * config.speed;
      }
      const t = timeRef.current;

      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

      const mouseX = config.mouseInteraction ? mouseRef.current.x : 0;
      const mouseY = config.mouseInteraction ? mouseRef.current.y : 0;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Fundo
      ctx.fillStyle = '#010a12';
      ctx.fillRect(0, 0, width, height);

      const glowX = width * 0.2 + mouseX * 30;
      const glowY = height * 0.22 + mouseY * 20;
      const glowRadius = Math.max(width, height) * 0.85;

      const bgGlow = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, glowRadius);
      bgGlow.addColorStop(0, 'rgba(6, 68, 86, 0.95)');
      bgGlow.addColorStop(0.25, 'rgba(4, 46, 62, 0.85)');
      bgGlow.addColorStop(0.55, 'rgba(3, 24, 38, 0.95)');
      bgGlow.addColorStop(0.85, 'rgba(2, 12, 20, 1.0)');
      bgGlow.addColorStop(1, 'rgba(1, 7, 13, 1.0)');

      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      const vignette = ctx.createLinearGradient(0, 0, width, height);
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(0.6, 'rgba(0, 0, 0, 0.15)');
      vignette.addColorStop(1, 'rgba(0, 3, 6, 0.7)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      // 2. Partículas da onda 3D
      const strands = config.strandsCount;
      const points = config.pointsPerStrand;
      const particles = [];

      const focalLength = config.perspective;
      const ribbonHalfWidth = Math.min(height * 0.24, 180);

      for (let i = 0; i < points; i++) {
        const u = -0.06 + (i / (points - 1)) * 1.12;

        const phase1 = t * 0.75 * config.frequency;
        const phase2 = t * 0.45 * config.frequency;
        const phase3 = t * 0.95 * config.frequency;

        const curveShapeY =
          Math.sin(u * Math.PI * 2.1 - 0.75) * 0.18 +
          Math.sin(u * Math.PI * 4.3 - 0.2) * 0.06 +
          Math.cos(u * Math.PI * 1.2 + 0.4) * 0.05;

        const dynamicWave =
          Math.sin(u * Math.PI * 3.2 - phase1) * 0.045 +
          Math.sin(u * Math.PI * 6.4 + phase2) * 0.02 +
          Math.cos(u * Math.PI * 1.8 - phase3) * 0.035;

        const centerY = height * (0.47 + (curveShapeY + dynamicWave) * config.amplitude);
        const centerX = (u - 0.5) * (width * 1.12);

        const centerZ =
          Math.sin(u * Math.PI * 2.6 + phase2) * 110 +
          Math.cos(u * Math.PI * 1.5 - phase1) * 60;

        const twistBase =
          u * Math.PI * 2.3 +
          Math.sin(u * Math.PI * 3.4 + phase1 * 0.7) * 0.75 * config.twistStrength;

        const loopTwist = u > 0.6 ? Math.sin((u - 0.6) * Math.PI * 3.5) * 1.8 : 0;
        const theta = twistBase + loopTwist;

        const widthEnvelope = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI);
        const currentRibbonWidth = ribbonHalfWidth * (0.65 + 0.45 * widthEnvelope);

        for (let s = 0; s < strands; s++) {
          const v = (s / (strands - 1)) * 2 - 1;

          const cosT = Math.cos(theta);
          const sinT = Math.sin(theta);

          const offsetX = -v * currentRibbonWidth * sinT * 0.35;
          const offsetY = v * currentRibbonWidth * cosT;
          const offsetZ = v * currentRibbonWidth * sinT * 1.25;

          let pX = centerX + offsetX;
          let pY = centerY + offsetY - height / 2;
          let pZ = centerZ + offsetZ;

          const camRotX = mouseY * 0.18;
          const camRotY = mouseX * 0.18;

          const cosY = Math.cos(camRotY);
          const sinY = Math.sin(camRotY);
          const x1 = pX * cosY + pZ * sinY;
          const z1 = -pX * sinY + pZ * cosY;

          const cosX = Math.cos(camRotX);
          const sinX = Math.sin(camRotX);
          const y2 = pY * cosX - z1 * sinX;
          const z2 = pY * sinX + z1 * cosX;

          const zDist = focalLength + z2;
          if (zDist < 80) continue;

          const scale = focalLength / zDist;
          const projX = width / 2 + x1 * scale;
          const projY = height / 2 + y2 * scale;

          const normDepth = Math.max(0, Math.min(1, (z2 + 250) / 500));

          const baseR = config.baseDotSize * scale;
          const radius = Math.max(0.6, Math.min(4.5, baseR * (0.85 + normDepth * 0.4)));

          const edgeFade = Math.sin(Math.max(0, Math.min(1, (u + 0.05) / 1.1)) * Math.PI);
          const depthAlpha = 0.25 + 0.75 * normDepth;
          const alpha = Math.max(0.08, Math.min(0.98, edgeFade * depthAlpha));

          const { r, g, b } = getColorPalette(normDepth, v, u, t);

          particles.push({ x: x1, y: y2, z: z2, u, v, scale, projX, projY, radius, alpha, r, g, b });
        }
      }

      // 3. Ordenar por profundidade (pintor: trás -> frente)
      particles.sort((a, b) => a.z - b.z);

      // 4. Partículas ambiente flutuantes
      for (const ap of ambientParticles) {
        ap.xRatio += ap.speedX;
        ap.yRatio += ap.speedY;
        if (ap.xRatio < 0.05) ap.xRatio = 0.95;
        if (ap.xRatio > 0.95) ap.xRatio = 0.05;
        if (ap.yRatio < 0.15) ap.yRatio = 0.85;
        if (ap.yRatio > 0.85) ap.yRatio = 0.15;

        const pulse = 0.8 + 0.2 * Math.sin(t * 1.5 + ap.pulseOffset);
        const zDist = focalLength + ap.z;
        const scale = focalLength / Math.max(100, zDist);

        const px = width * ap.xRatio + mouseX * 25 * scale;
        const py = height * ap.yRatio + mouseY * 25 * scale;
        const pr = ap.baseRadius * scale * pulse * config.glowIntensity;
        const pAlpha = ap.alpha * pulse;

        const radGrad = ctx.createRadialGradient(px, py, 0, px, py, pr * 3.5);
        radGrad.addColorStop(0, `rgba(103, 232, 249, ${pAlpha * 0.95})`);
        radGrad.addColorStop(0.35, `rgba(34, 211, 238, ${pAlpha * 0.55})`);
        radGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');

        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(px, py, pr * 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(224, 254, 255, ${pAlpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.8, pr * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Partículas da onda
      const particleLen = particles.length;
      for (let idx = 0; idx < particleLen; idx++) {
        const p = particles[idx];

        ctx.beginPath();
        ctx.arc(p.projX, p.projY, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${p.alpha})`;
        ctx.fill();

        if (p.scale > 1.15 && p.alpha > 0.7 && config.glowIntensity > 0.5) {
          ctx.beginPath();
          ctx.arc(p.projX, p.projY, p.radius * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${p.alpha * 0.18 * config.glowIntensity})`;
          ctx.fill();
        }
      }

      // 6. 5 pontos centrais inferiores
      const bottomDotsCount = 5;
      const bottomCenterX = width * 0.495;
      const bottomCenterY = height * 0.78;
      const dotSpacing = 11;

      for (let d = 0; d < bottomDotsCount; d++) {
        const dx = bottomCenterX + (d - (bottomDotsCount - 1) / 2) * dotSpacing;
        const dy = bottomCenterY;
        const isFirst = d === 0;

        const dotPulse = 0.8 + 0.2 * Math.sin(t * 2 + d * 0.4);
        const radius = isFirst ? 2.2 * dotPulse : 1.3;
        const alpha = isFirst ? 0.75 : 0.45;

        ctx.beginPath();
        ctx.arc(dx, dy, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34, 211, 238, ${alpha})`;
        ctx.fill();

        if (isFirst) {
          ctx.beginPath();
          ctx.arc(dx, dy, radius * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(34, 211, 238, ${alpha * 0.25})`;
          ctx.fill();
        }
      }

      ctx.restore();
      animFrameId.current = requestAnimationFrame(render);
    };

    animFrameId.current = requestAnimationFrame(render);

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      mouseRef.current.targetX = nx;
      mouseRef.current.targetY = ny;
    };

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        const nx = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((touch.clientY - rect.top) / rect.height) * 2 - 1;
        mouseRef.current.targetX = nx;
        mouseRef.current.targetY = ny;
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current.targetX = 0;
      mouseRef.current.targetY = 0;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (animFrameId.current) {
        cancelAnimationFrame(animFrameId.current);
      }
      resizeObserver.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [config, getColorPalette]);

  return <canvas ref={canvasRef} className="wave-particle-canvas" />;
};

export default WaveCanvas;
