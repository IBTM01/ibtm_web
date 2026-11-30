import { Clock, Workflow, Landmark, ShieldCheck, TrendingUp, Layers, Zap, Users, Globe, Lock, Award, ClipboardList, Code2, GraduationCap } from "lucide-react";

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

export function resolveAboutCardIcon(iconKey, fallbackIndex = 0) {
  if (iconKey && ICON_MAP[iconKey]) return ICON_MAP[iconKey];
  const fallbackList = ABOUT_CARD_ICONS.map((option) => option.Icon);
  return fallbackList[fallbackIndex % fallbackList.length];
}
