import { MapPin, Phone, Smartphone, Mail, Clock, Globe, Building2 } from "lucide-react";

export const CONTACT_ICONS = [
  { value: "map-pin", label: "Localização", Icon: MapPin },
  { value: "phone", label: "Telefone", Icon: Phone },
  { value: "smartphone", label: "Telemóvel", Icon: Smartphone },
  { value: "mail", label: "E-mail", Icon: Mail },
  { value: "clock", label: "Horário", Icon: Clock },
  { value: "globe", label: "Website", Icon: Globe },
  { value: "building", label: "Instituição", Icon: Building2 },
];

const ICON_MAP = Object.fromEntries(CONTACT_ICONS.map((option) => [option.value, option.Icon]));

export function resolveContactIcon(iconKey, fallbackIndex = 0) {
  if (iconKey && ICON_MAP[iconKey]) return ICON_MAP[iconKey];
  const fallbackList = CONTACT_ICONS.map((option) => option.Icon);
  return fallbackList[fallbackIndex % fallbackList.length];
}
