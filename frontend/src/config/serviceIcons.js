import { Users, MonitorCog, Database, Headset, ShieldCheck, Workflow, Landmark, Network, CalendarCheck, Wrench } from "lucide-react";

export const SERVICE_ICONS = [
  { value: "users", label: "Pessoas", Icon: Users },
  { value: "monitor-cog", label: "Aplicação", Icon: MonitorCog },
  { value: "database", label: "Base de dados", Icon: Database },
  { value: "headset", label: "Helpdesk", Icon: Headset },
  { value: "shield", label: "Segurança", Icon: ShieldCheck },
  { value: "workflow", label: "Automação", Icon: Workflow },
  { value: "landmark", label: "Instituição", Icon: Landmark },
  { value: "network", label: "Integração", Icon: Network },
  { value: "calendar-check", label: "Calendário", Icon: CalendarCheck },
  { value: "wrench", label: "Manutenção", Icon: Wrench },
];

const ICON_MAP = Object.fromEntries(SERVICE_ICONS.map((option) => [option.value, option.Icon]));

export function resolveServiceIcon(iconKey, fallbackIndex = 0) {
  if (iconKey && ICON_MAP[iconKey]) return ICON_MAP[iconKey];
  const fallbackList = SERVICE_ICONS.map((option) => option.Icon);
  return fallbackList[fallbackIndex % fallbackList.length];
}
