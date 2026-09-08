import { useEffect, useRef, useMemo } from "react";

import { COLOR_THEMES } from "./presets";
import "./wave-particles.css";

/*
    WAVE PARTICLES — extraído do projecto "Ondas de Partículas
    Fluídas" (ficheiro original: ParticleCanvas.jsx), adaptado para
    correr sozinho como fundo de secção, sem a barra de controlos
    nem o painel de estatísticas da demonstração original (essas
    partes ficaram para trás, só o motor de desenho é que veio).

    Substitui o WaveCanvas (esse continua no projecto, para usar
    noutro sítio se for preciso — nunca mais é usado aqui).

    Uso: <WaveParticles /> — já vem com uma configuração e paleta
    de cor (as próprias cores da marca IBTM: #35A3E7 / #052E5E)
    prontas, sem precisar de nenhuma prop.
*/

// Configuração por omissão — mistura dos presets "Fita Harmónica"
// (para o movimento, mais suave e "achatado", parecido a uma fita)
// com a paleta de cor "user-cyan-blue" do projecto original, que já
// usa exactamente as cores da IBTM.
const DEFAULT_CONFIG = {
  speed: 0.4,
  amplitude: 75,
  strands: 28,
  pointsPerStrand: 140,
  frequency: 2.2,
  twist: 1.4,
  envelopePower: 1.6,
  pointSize: 1.6,
  glowIntensity: 0.4,
  mouseInteraction: true,
  mouseForce: 1.0,
  themeId: "user-cyan-blue",
  isPaused: false,
  dispersion: 1.0,
  // Quando a false, a "fita" organizada (o desenho da onda em si)
  // não chega a desenhar-se — ficam só as partículas soltas
  // (ambient) a flutuar, sem forma nenhuma.
  showWave: true,
};

const hexToRgb = (hex) => {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
};

const createDetachedParticle = (curr, waveWidth, initialDispersal = false) => {
  const u = 0.12 + Math.random() * 0.76;
  const sinU = Math.sin(Math.PI * u);
  const envelope = Math.pow(Math.max(0, sinU), curr.envelopePower);

  const normStrand = Math.random() - 0.5;
  const strandPhase = normStrand * curr.twist * 1.8;
  const strandDepthOffset = normStrand * 40;

  const waveAngle1 = u * curr.frequency * Math.PI * 2 - curr.time * 2.5 + strandPhase;
  const yWave1 = Math.sin(waveAngle1) * curr.amplitude;
  const yWave2 = Math.sin(u * (curr.frequency * 1.5) * Math.PI * 2 - curr.time * 1.8 + strandPhase * 0.7) * (curr.amplitude * 0.35);
  const zWave1 = Math.cos(waveAngle1) * (curr.amplitude * 0.9);
  const zWave2 = Math.cos(u * (curr.frequency * 1.5) * Math.PI * 2 - curr.time * 1.8 + strandPhase * 0.7) * (curr.amplitude * 0.25);

  const originX = (u - 0.5) * waveWidth;
  const originY = (yWave1 + yWave2 + normStrand * 20) * envelope;
  const originZ = (zWave1 + zWave2 + strandDepthOffset) * envelope;

  const rotSpeed = (curr.speed || 0.25) * 35;
  const tanVy = Math.cos(waveAngle1) * rotSpeed;
  const tanVz = -Math.sin(waveAngle1) * rotSpeed;

  const radDist = Math.hypot(originY, originZ) || 1;
  const push = 18 + Math.random() * 42;
  const pushY = (originY / radDist) * push;
  const pushZ = (originZ / radDist) * push;

  const maxLife = 5.0 + Math.random() * 7.0;
  const life = initialDispersal ? Math.random() * maxLife : maxLife;

  const driftSec = initialDispersal ? maxLife - life : 0;
  const dispersalRadius = driftSec * (25 + Math.random() * 40);
  const dispersalAngle = Math.random() * Math.PI * 2;

  return {
    x: originX + (Math.random() - 0.5) * 20 + Math.cos(dispersalAngle) * dispersalRadius * 0.7,
    y: originY + (tanVy * 0.4 + pushY) * (driftSec * 0.4) + Math.sin(dispersalAngle) * dispersalRadius,
    z: originZ + (tanVz * 0.4 + pushZ) * (driftSec * 0.4) + (Math.random() - 0.5) * dispersalRadius,
    vx: (Math.random() - 0.5) * 25,
    vy: tanVy * 0.4 + pushY + (Math.random() - 0.5) * 15,
    vz: tanVz * 0.4 + pushZ + (Math.random() - 0.5) * 15,
    size: 0.7 + Math.random() * 1.5,
    maxAlpha: 0.35 + Math.random() * 0.5,
    life,
    maxLife,
    twinklePhase: Math.random() * Math.PI * 2,
    twinkleSpeed: 1.8 + Math.random() * 3.5,
    colorType: Math.random() > 0.6 ? "highlight" : Math.random() > 0.25 ? "primary" : "bright",
    driftAngle: Math.random() * Math.PI * 2,
  };
};

export function WaveParticles({ config: configOverrides, className }) {
  const config = useMemo(() => ({ ...DEFAULT_CONFIG, ...configOverrides }), [configOverrides]);

  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const mouseRef = useRef({
    x: -9999,
    y: -9999,
    targetX: -9999,
    targetY: -9999,
    isHovered: false,
  });

  const currentRef = useRef({
    amplitude: config.amplitude,
    frequency: config.frequency,
    speed: config.speed,
    twist: config.twist,
    envelopePower: config.envelopePower,
    strands: config.strands,
    pointsPerStrand: config.pointsPerStrand,
    dispersion: config.dispersion,
    rotX: 0,
    rotY: 0,
    targetRotX: 0,
    targetRotY: 0,
    time: 0,
  });

  const shockwavesRef = useRef([]);
  const ambientParticlesRef = useRef([]);
  const seededRef = useRef(false);

  const theme = useMemo(() => {
    return COLOR_THEMES.find((t) => t.id === config.themeId) || COLOR_THEMES[0];
  }, [config.themeId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let animationId;
    let lastTime = performance.now();

    const handleResize = () => {
      if (!canvas || !containerRef.current) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    const render = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const width = canvas.width / (window.devicePixelRatio || 1);
      const height = canvas.height / (window.devicePixelRatio || 1);
      const centerX = width * 0.5;
      const centerY = height * 0.5;

      ctx.save();

      const bgGradient = ctx.createRadialGradient(
        centerX,
        centerY * 0.95,
        width * 0.05,
        centerX,
        centerY,
        Math.max(width, height) * 0.8
      );
      bgGradient.addColorStop(0, theme.bgGlow);
      bgGradient.addColorStop(0.45, theme.bgMid);
      bgGradient.addColorStop(1, theme.bgDark);

      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      const vignette = ctx.createRadialGradient(
        centerX,
        centerY,
        Math.min(width, height) * 0.4,
        centerX,
        centerY,
        Math.max(width, height) * 0.85
      );
      vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
      vignette.addColorStop(1, "rgba(1, 10, 24, 0.55)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      const shockwaves = shockwavesRef.current;
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += sw.maxRadius * 1.8 * dt;
        sw.life -= dt * 1.4;
        if (sw.life <= 0) {
          shockwaves.splice(i, 1);
        } else {
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(139, 227, 255, ${sw.life * 0.25})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      const curr = currentRef.current;
      const lerpFactor = 0.08;

      if (!config.isPaused) {
        curr.time += dt * curr.speed;
      }

      curr.amplitude += (config.amplitude - curr.amplitude) * lerpFactor;
      curr.frequency += (config.frequency - curr.frequency) * lerpFactor;
      curr.speed += (config.speed - curr.speed) * lerpFactor;
      curr.twist += (config.twist - curr.twist) * lerpFactor;
      curr.envelopePower += (config.envelopePower - curr.envelopePower) * lerpFactor;
      curr.strands += (config.strands - curr.strands) * lerpFactor;
      curr.pointsPerStrand += (config.pointsPerStrand - curr.pointsPerStrand) * lerpFactor;
      curr.dispersion += (config.dispersion - curr.dispersion) * lerpFactor;

      const mouse = mouseRef.current;
      if (mouse.isHovered && config.mouseInteraction) {
        const ndx = (mouse.targetX - centerX) / (width * 0.5);
        const ndy = (mouse.targetY - centerY) / (height * 0.5);
        curr.targetRotY = ndx * 0.45 * config.mouseForce;
        curr.targetRotX = -ndy * 0.35 * config.mouseForce;
        mouse.x += (mouse.targetX - mouse.x) * 0.12;
        mouse.y += (mouse.targetY - mouse.y) * 0.12;
      } else {
        curr.targetRotY = Math.sin(curr.time * 0.6) * 0.08;
        curr.targetRotX = Math.cos(curr.time * 0.4) * 0.05;
        mouse.x = -9999;
        mouse.y = -9999;
      }

      curr.rotX += (curr.targetRotX - curr.rotX) * 0.06;
      curr.rotY += (curr.targetRotY - curr.rotY) * 0.06;

      const numStrands = Math.round(curr.strands);
      const pointsPerStrand = Math.round(curr.pointsPerStrand);

      const waveWidth = width * 0.94;
      const cameraDist = 750;

      if (!seededRef.current && curr.dispersion > 0) {
        seededRef.current = true;
        const initialCount = Math.round(150 * curr.dispersion);
        for (let i = 0; i < initialCount; i++) {
          ambientParticlesRef.current.push(createDetachedParticle(curr, waveWidth, true));
        }
      }

      const ambientList = ambientParticlesRef.current;
      const targetAmbient = Math.round(200 * Math.max(0, curr.dispersion));
      if (!config.isPaused && curr.dispersion > 0 && ambientList.length < targetAmbient) {
        const toSpawn = Math.min(2, targetAmbient - ambientList.length);
        for (let i = 0; i < toSpawn; i++) {
          ambientList.push(createDetachedParticle(curr, waveWidth, false));
        }
      }

      const cosRotY = Math.cos(curr.rotY);
      const sinRotY = Math.sin(curr.rotY);
      const cosRotX = Math.cos(curr.rotX);
      const sinRotX = Math.sin(curr.rotX);

      const rgbPrimary = hexToRgb(theme.particlePrimary);
      const rgbHighlight = hexToRgb(theme.particleHighlight);
      const rgbDeep = hexToRgb(theme.particleDeep);

      ctx.globalCompositeOperation = "lighter";

      const time = curr.time;
      const baseAmp = curr.amplitude;
      const freq = curr.frequency;
      const twist = curr.twist;
      const envPower = curr.envelopePower;
      const pointSize = config.pointSize;
      const glowMultiplier = config.glowIntensity;

      if (config.showWave) {
        for (let s = 0; s < numStrands; s++) {
          const normStrand = numStrands > 1 ? s / (numStrands - 1) - 0.5 : 0;
          const strandPhase = normStrand * twist * 1.8;
          const strandDepthOffset = normStrand * 40;

          for (let p = 0; p < pointsPerStrand; p++) {
            const u = p / (pointsPerStrand - 1);

            const sinU = Math.sin(Math.PI * u);
            const envelope = Math.pow(Math.max(0, sinU), envPower);

            if (envelope < 0.005) continue;

            const waveAngle1 = u * freq * Math.PI * 2 - time * 2.5 + strandPhase;
            const waveAngle2 = u * (freq * 1.5) * Math.PI * 2 - time * 1.8 + strandPhase * 0.7;
            const waveAngle3 = u * (freq * 0.6) * Math.PI * 2 + time * 1.1;

            let x = (u - 0.5) * waveWidth;
            let y = (Math.sin(waveAngle1) * baseAmp + Math.sin(waveAngle2) * (baseAmp * 0.35) + normStrand * 20) * envelope;
            let z = (Math.cos(waveAngle1) * (baseAmp * 0.9) + Math.cos(waveAngle2) * (baseAmp * 0.25) + strandDepthOffset) * envelope;

            x += Math.sin(waveAngle3) * 15 * envelope;

            if (config.mouseInteraction && mouse.x > 0) {
              const approxScreenX = centerX + x;
              const approxScreenY = centerY + y;
              const dx = approxScreenX - mouse.x;
              const dy = approxScreenY - mouse.y;
              const distSq = dx * dx + dy * dy;
              const maxDist = 200;

              if (distSq < maxDist * maxDist && distSq > 0) {
                const dist = Math.sqrt(distSq);
                const force = (1 - dist / maxDist) * config.mouseForce;
                const pushY = (dy / dist) * force * 55;
                const pushZ = -force * 70;
                y += pushY;
                z += pushZ;
              }
            }

            for (let k = 0; k < shockwaves.length; k++) {
              const sw = shockwaves[k];
              const approxScreenX = centerX + x;
              const approxScreenY = centerY + y;
              const dx = approxScreenX - sw.x;
              const dy = approxScreenY - sw.y;
              const dist = Math.hypot(dx, dy);
              const ringDist = Math.abs(dist - sw.radius);

              if (ringDist < 60) {
                const ringFactor = (1 - ringDist / 60) * sw.life;
                const pushY = Math.sin((ringDist / 60) * Math.PI) * 45 * ringFactor;
                y += pushY;
                z += (Math.random() - 0.5) * 20 * ringFactor;
              }
            }

            const xRot = x * cosRotY + z * sinRotY;
            const zTmp = -x * sinRotY + z * cosRotY;
            const yRot = y * cosRotX - zTmp * sinRotX;
            const zRot = y * sinRotX + zTmp * cosRotX;

            const scale = cameraDist / (cameraDist + zRot);
            const screenX = centerX + xRot * scale;
            const screenY = centerY + yRot * scale;

            if (scale <= 0 || screenX < -50 || screenX > width + 50 || screenY < -50 || screenY > height + 50) {
              continue;
            }

            const normDepth = Math.max(0, Math.min(1, (zRot + 150) / 300));
            const crestLight = Math.max(0, -y / (baseAmp || 1));
            const brightnessFactor = (0.55 + crestLight * 0.45) * (0.6 + normDepth * 0.4);

            let r;
            let g;
            let b;

            if (crestLight > 0.4) {
              const hlFactor = (crestLight - 0.4) / 0.6;
              r = Math.round(rgbPrimary.r + (rgbHighlight.r - rgbPrimary.r) * hlFactor);
              g = Math.round(rgbPrimary.g + (rgbHighlight.g - rgbPrimary.g) * hlFactor);
              b = Math.round(rgbPrimary.b + (rgbHighlight.b - rgbPrimary.b) * hlFactor);
            } else {
              const dpFactor = 1 - crestLight / 0.4;
              r = Math.round(rgbPrimary.r + (rgbDeep.r - rgbPrimary.r) * (dpFactor * 0.5));
              g = Math.round(rgbPrimary.g + (rgbDeep.g - rgbPrimary.g) * (dpFactor * 0.5));
              b = Math.round(rgbPrimary.b + (rgbDeep.b - rgbPrimary.b) * (dpFactor * 0.5));
            }

            const baseAlpha = Math.min(1, envelope * 1.35 * brightnessFactor);
            const alpha = Math.max(0.08, baseAlpha);
            const currentRadius = Math.max(0.6, pointSize * scale * (0.8 + crestLight * 0.4));

            ctx.beginPath();
            ctx.arc(screenX, screenY, currentRadius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            ctx.fill();

            if (glowMultiplier > 0.2 && (crestLight > 0.5 || (p % 4 === 0 && envelope > 0.5))) {
              const haloRadius = currentRadius * (2.2 + glowMultiplier * 1.4);
              const haloAlpha = alpha * 0.22 * glowMultiplier;
              ctx.beginPath();
              ctx.arc(screenX, screenY, haloRadius, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${rgbHighlight.r}, ${rgbHighlight.g}, ${rgbHighlight.b}, ${haloAlpha})`;
              ctx.fill();
            }
          }
        }

      }

      for (let i = ambientList.length - 1; i >= 0; i--) {
        const ap = ambientList[i];
        if (!config.isPaused) {
          ap.life -= dt;
          if (ap.life <= 0) {
            ambientList.splice(i, 1);
            continue;
          }

          ap.vx *= 0.988;
          ap.vy *= 0.988;
          ap.vz *= 0.988;

          ap.x += (ap.vx + Math.cos(curr.time * 0.4 + ap.driftAngle) * 7) * dt;
          ap.y += (ap.vy + Math.sin(curr.time * 0.5 + ap.driftAngle) * 8) * dt;
          ap.z += (ap.vz + Math.sin(curr.time * 0.3 + ap.driftAngle * 1.4) * 6) * dt;

          if (config.mouseInteraction && mouse.x > 0) {
            const approxX = centerX + ap.x;
            const approxY = centerY + ap.y;
            const dx = approxX - mouse.x;
            const dy = approxY - mouse.y;
            const distSq = dx * dx + dy * dy;
            const maxMDist = 150;
            if (distSq < maxMDist * maxMDist && distSq > 0) {
              const d = Math.sqrt(distSq);
              const force = (1 - d / maxMDist) * config.mouseForce * 50 * dt;
              ap.x += (dx / d) * force * 15;
              ap.y += (dy / d) * force * 15;
            }
          }

          for (let k = 0; k < shockwaves.length; k++) {
            const sw = shockwaves[k];
            const approxX = centerX + ap.x;
            const approxY = centerY + ap.y;
            const dx = approxX - sw.x;
            const dy = approxY - sw.y;
            const dist = Math.hypot(dx, dy);
            const ringDist = Math.abs(dist - sw.radius);
            if (ringDist < 50) {
              const ringFactor = (1 - ringDist / 50) * sw.life * 30 * dt;
              ap.x += (dx / (dist || 1)) * ringFactor * 14;
              ap.y += (dy / (dist || 1)) * ringFactor * 14;
              ap.z += (Math.random() - 0.5) * ringFactor * 18;
            }
          }
        }

        const xRot = ap.x * cosRotY + ap.z * sinRotY;
        const zTmp = -ap.x * sinRotY + ap.z * cosRotY;
        const yRot = ap.y * cosRotX - zTmp * sinRotX;
        const zRot = ap.y * sinRotX + zTmp * cosRotX;

        const scale = cameraDist / (cameraDist + zRot);
        const screenX = centerX + xRot * scale;
        const screenY = centerY + yRot * scale;

        if (scale <= 0 || screenX < -80 || screenX > width + 80 || screenY < -80 || screenY > height + 80) {
          continue;
        }

        const progress = 1 - ap.life / ap.maxLife;
        let lifeFactor = 1;
        if (progress < 0.15) {
          lifeFactor = progress / 0.15;
        } else if (progress > 0.65) {
          lifeFactor = Math.max(0, (1 - progress) / 0.35);
        }

        const twinkle = 0.8 + 0.25 * Math.sin(curr.time * ap.twinkleSpeed + ap.twinklePhase);
        const alpha = Math.max(0, Math.min(1, ap.maxAlpha * lifeFactor * twinkle));

        if (alpha < 0.02) continue;

        const particleRadius = Math.max(0.6, ap.size * scale);

        let pr = rgbPrimary.r;
        let pg = rgbPrimary.g;
        let pb = rgbPrimary.b;

        if (ap.colorType === "highlight") {
          pr = rgbHighlight.r;
          pg = rgbHighlight.g;
          pb = rgbHighlight.b;
        } else if (ap.colorType === "bright") {
          pr = Math.min(255, rgbHighlight.r + 40);
          pg = Math.min(255, rgbHighlight.g + 40);
          pb = Math.min(255, rgbHighlight.b + 40);
        }

        ctx.beginPath();
        ctx.arc(screenX, screenY, particleRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${alpha})`;
        ctx.fill();

        if (particleRadius > 1.0 && alpha > 0.3) {
          ctx.beginPath();
          ctx.arc(screenX, screenY, particleRadius * 2.3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgbHighlight.r}, ${rgbHighlight.g}, ${rgbHighlight.b}, ${alpha * 0.16})`;
          ctx.fill();
        }
      }

      ctx.restore();
      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, [config, theme]);

  const handlePointerMove = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseRef.current.targetX = e.clientX - rect.left;
    mouseRef.current.targetY = e.clientY - rect.top;
    mouseRef.current.isHovered = true;
  };

  const handlePointerLeave = () => {
    mouseRef.current.isHovered = false;
  };

  const handleClick = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    shockwavesRef.current.push({
      x,
      y,
      radius: 10,
      maxRadius: Math.max(rect.width, rect.height) * 0.38,
      life: 1.0,
    });
  };

  return (
    <div
      ref={containerRef}
      className={className ? `wp-canvas-container ${className}` : "wp-canvas-container"}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
    >
      <canvas ref={canvasRef} className="wp-particle-canvas" />
    </div>
  );
}
