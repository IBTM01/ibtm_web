import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import confetti from 'canvas-confetti';
import KukuraMonitor from './KukuraMonitor';

import './kukura-realtime.css';

/*
    KUKURA REALTIME — animação 3D do terminal holográfico, portada
    do protótipo standalone (Google AI Studio) para dentro do
    próprio sistema, para a secção "Actividade em Tempo Real" da
    Página de Introdução (ver Intro.jsx). Só a animação, sem nenhum
    controlo — decisão já tomada antes de aqui chegar.
*/

const INITIAL_AUDIT_EVENTS = [
  { id: 'evt-1', dotColor: 'emerald', actor: '(System) - Kukura Microfinanças', action: 'gerou', target: 'Relatório Mensal', relativeTime: 'há 18 min' },
  { id: 'evt-2', dotColor: 'sky', actor: 'Edson Matessane', action: 'criou', target: 'Cliente INT000001', relativeTime: 'há 15 min' },
  { id: 'evt-3', dotColor: 'sky', actor: 'Alberto Marenjua', action: 'aprovou', target: 'Cliente INT000001', relativeTime: 'há 12 min' },
  { id: 'evt-4', dotColor: 'sky', actor: 'High Level Admin', action: 'visualizou', target: 'Aplicação Clientes', relativeTime: 'há 9 min' },
  { id: 'evt-5', dotColor: 'rose', actor: '(System) - Kukura Microfinanças', action: 'marcou', target: 'Prestação em Atraso - EMP00005 - INT000010', relativeTime: 'há 6 min' },
  { id: 'evt-6', dotColor: 'sky', actor: 'Adilson Manjate', action: 'desembolsou', target: 'Empréstimo EMP00003', relativeTime: 'há 3 min' },
  { id: 'evt-7', dotColor: 'sky', actor: 'Edson Matessane', action: 'editou', target: 'Cliente INT000002', relativeTime: 'Agora mesmo' },
];

const CARD_META = [
  { id: 'card-clients', key: 'clients', color: 'sky', position: 'top-left', depthZ: 75, floatDelay: 0, floatDuration: 4.8, floatYRange: [-8, 8] },
  { id: 'card-core', key: 'core', color: 'cyan', position: 'center-top', depthZ: 115, floatDelay: 0.3, floatDuration: 4.5, floatYRange: [-6, 6] },
  { id: 'card-report', key: 'report', color: 'emerald', position: 'bottom-left', depthZ: 65, floatDelay: 1.1, floatDuration: 4.2, floatYRange: [-7, 7] },
];

const FIXED_SETTINGS = {
  floatIntensity: 1,
  parallaxIntensity: 1,
  layerSeparation: 1,
  hudSpeed: 1,
  glowEnabled: true,
  particlesEnabled: true,
  glassShineEnabled: true,
};

export default function KukuraRealtime() {
  const { t } = useTranslation();
  const INITIAL_CARDS = CARD_META.map((meta) => ({
    ...meta,
    title: t(`kukuraRealtime.cards.${meta.key}.title`),
    subtitle: t(`kukuraRealtime.cards.${meta.key}.subtitle`),
    value: t(`kukuraRealtime.cards.${meta.key}.value`),
    badge: t(`kukuraRealtime.cards.${meta.key}.badge`),
  }));
  const [events, setEvents] = useState(INITIAL_AUDIT_EVENTS);
  const [cards, setCards] = useState(INITIAL_CARDS);
  const [cardPulseTriggers, setCardPulseTriggers] = useState({});
  const [latestEventId, setLatestEventId] = useState(null);
  const [animationKey] = useState(1);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 28, stiffness: 120, mass: 0.8 };
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);

  const topDownRotateX = useTransform(smoothMouseY, [-0.5, 0.5], [-2 + 4 * FIXED_SETTINGS.parallaxIntensity, -2 - 4 * FIXED_SETTINGS.parallaxIntensity]);
  const topDownRotateY = useTransform(smoothMouseX, [-0.5, 0.5], [-4 * FIXED_SETTINGS.parallaxIntensity, 4 * FIXED_SETTINGS.parallaxIntensity]);

  const containerRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const triggerAction = useCallback((type) => {
    const newId = `evt-${Date.now()}`;
    setLatestEventId(newId);
    setCardPulseTriggers((prev) => ({ ...prev, reactor: Date.now() }));

    if (type === 'client') {
      setCards((prev) => prev.map((c) => (c.id === 'card-clients' ? { ...c, value: '129 Activos', badge: '+15% Mês' } : c)));
      setCardPulseTriggers((prev) => ({ ...prev, 'card-clients': Date.now() }));
      const clientNumber = Math.floor(Math.random() * 900) + 100;
      setEvents((prev) => [
        { id: newId, dotColor: 'sky', actor: 'Edson Matessane', action: 'registou', target: `Cliente INT000${clientNumber}`, relativeTime: 'Agora mesmo', isNew: true },
        ...prev.slice(0, 5),
      ]);
    } else if (type === 'loan') {
      const loanNum = Math.floor(Math.random() * 90) + 4;
      const loanCode = `EMP0000${loanNum}`;
      setCards((prev) => prev.map((c) => (c.id === 'card-loans' ? { ...c, value: '52.000 MT', subtitle: `${loanCode} desembolsado` } : c)));
      setCardPulseTriggers((prev) => ({ ...prev, 'card-loans': Date.now() }));
      setEvents((prev) => [
        { id: newId, dotColor: 'amber', actor: 'Adilson Manjate', action: 'desembolsou', target: `Empréstimo ${loanCode}`, relativeTime: 'Agora mesmo', isNew: true },
        ...prev.slice(0, 5),
      ]);
    } else if (type === 'report') {
      setCardPulseTriggers((prev) => ({ ...prev, 'card-report': Date.now() }));
      setEvents((prev) => [
        { id: newId, dotColor: 'emerald', actor: '(System) - Kukura Microfinanças', action: 'gerou', target: 'Relatório Trimestral Q3', relativeTime: 'Agora mesmo', isNew: true },
        ...prev.slice(0, 5),
      ]);
    } else if (type === 'approval') {
      setCardPulseTriggers((prev) => ({ ...prev, 'card-approval': Date.now() }));
      setEvents((prev) => [
        { id: newId, dotColor: 'indigo', actor: 'Alberto Marenjua', action: 'validou', target: 'Auditoria de Conformidade', relativeTime: 'Agora mesmo', isNew: true },
        ...prev.slice(0, 5),
      ]);
      try {
        confetti({ particleCount: 40, spread: 70, origin: { y: 0.6 }, colors: ['#22d3ee', '#38bdf8', '#10b981', '#f59e0b'] });
      } catch {
        // sem confetti, sem problema nenhum
      }
    } else if (type === 'view') {
      const clientNumber = Math.floor(Math.random() * 900) + 100;
      setEvents((prev) => [
        { id: newId, dotColor: 'sky', actor: 'High Level Admin', action: 'visualizou', target: `Cliente INT000${clientNumber}`, relativeTime: 'Agora mesmo', isNew: true },
        ...prev.slice(0, 5),
      ]);
    } else if (type === 'edit') {
      const clientNumber = Math.floor(Math.random() * 900) + 100;
      setEvents((prev) => [
        { id: newId, dotColor: 'sky', actor: 'Edson Matessane', action: 'editou', target: `Cliente INT000${clientNumber}`, relativeTime: 'Agora mesmo', isNew: true },
        ...prev.slice(0, 5),
      ]);
    } else if (type === 'export') {
      setEvents((prev) => [
        { id: newId, dotColor: 'sky', actor: 'Alberto Marenjua', action: 'exportou em PDF', target: 'Carteira de Crédito', relativeTime: 'Agora mesmo', isNew: true },
        ...prev.slice(0, 5),
      ]);
    } else if (type === 'session') {
      setEvents((prev) => [
        { id: newId, dotColor: 'emerald', actor: 'Adilson Manjate', action: 'entrou', target: 'Aplicação Contabilidade', relativeTime: 'Agora mesmo', isNew: true },
        ...prev.slice(0, 5),
      ]);
    }
  }, []);

  useEffect(() => {
    const actionPool = ['client', 'loan', 'approval', 'report', 'view', 'edit', 'export', 'session'];
    const initialTimer = setTimeout(() => triggerAction('client'), 1200);
    const interval = setInterval(() => {
      triggerAction(actionPool[Math.floor(Math.random() * actionPool.length)]);
    }, 5000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [triggerAction]);

  return (
    <div
      className="kr-viewport"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="kr-viewport-spotlight-wrap">
        <div className="kr-viewport-spotlight" />
      </div>

      <motion.div className="kr-stage" style={{ rotateX: topDownRotateX, rotateY: topDownRotateY, rotateZ: 0 }}>
        <KukuraMonitor
          viewMode="top-down"
          events={events}
          cards={cards}
          floatIntensity={FIXED_SETTINGS.floatIntensity}
          layerSeparation={FIXED_SETTINGS.layerSeparation}
          hudSpeed={FIXED_SETTINGS.hudSpeed}
          glassShineEnabled={FIXED_SETTINGS.glassShineEnabled}
          glowEnabled={FIXED_SETTINGS.glowEnabled}
          particlesEnabled={FIXED_SETTINGS.particlesEnabled}
          onCardClick={() => {}}
          selectedCardId={null}
          cardPulseTriggers={cardPulseTriggers}
          latestEventId={latestEventId}
          animationKey={animationKey}
          onReactorClick={() => {}}
        />
      </motion.div>
    </div>
  );
}
