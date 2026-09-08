import { Clock, Workflow, Landmark, ShieldCheck, TrendingUp, Layers, Zap, Users, Globe, Lock, Award, ClipboardList, Code2, GraduationCap } from "lucide-react";

// Os ícones que se podem escolher para um cartão da "Visão Geral"
// (Sobre Nós) ou para um membro da "Nossa Equipa" — tanto no
// selector da Administração como na renderização no site público
// vêm buscar a este mesmo sítio, para nunca desalinhar os dois.
export const ABOUT_CARD_ICONS = [
  { value: "clock", label: "Relógio", Icon: Clock },
  { value: "workflow", label: "Fluxo de trabalho", Icon: Workflow },
  { value: "landmark", label: "Instituição", Icon: Landmark },
  { value: "shield", label: "Segurança", Icon: ShieldCheck },
  { value: "trending-up", label: "Crescimento", Icon: TrendingUp },
  { value: "layers", label: "Camadas", Icon: Layers },
  { value: "zap", label: "Rapidez", Icon: Zap },
  { value: "users", label: "Pessoas", Icon: Users },
  { value: "globe", label: "Global", Icon: Globe },
  { value: "lock", label: "Privacidade", Icon: Lock },
  { value: "award", label: "Certificação", Icon: Award },
  { value: "clipboard-list", label: "Análise", Icon: ClipboardList },
  { value: "code", label: "Desenvolvimento", Icon: Code2 },
  { value: "graduation-cap", label: "Formação", Icon: GraduationCap },
];

const ICON_MAP = Object.fromEntries(ABOUT_CARD_ICONS.map((option) => [option.value, option.Icon]));

// Devolve o componente do ícone escolhido — se não houver nenhum
// definido (cartões antigos, criados antes deste selector existir),
// usa um ícone de reserva consoante a posição do cartão, para nunca
// aparecer em branco.
export function resolveAboutCardIcon(iconKey, fallbackIndex = 0) {
  if (iconKey && ICON_MAP[iconKey]) return ICON_MAP[iconKey];
  const fallbackList = ABOUT_CARD_ICONS.map((option) => option.Icon);
  return fallbackList[fallbackIndex % fallbackList.length];
}
