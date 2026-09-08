import { LayoutDashboard, FileText, Mail, Settings, Home, LogOut, LifeBuoy } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import ibtmLogo from "../../assets/ibtm-logo.png";

// A barra fina de ícones, à esquerda de tudo — só isto decide qual
// secção está activa (a barra lateral branca, ao lado, mostra o
// contexto dessa secção).
const RAIL_ITEMS = [
  { key: "overview", icon: LayoutDashboard, label: "Visão Geral" },
  { key: "content", icon: FileText, label: "Conteúdo do Site" },
  { key: "messages", icon: Mail, label: "Mensagens de Contacto" },
  { key: "support", icon: LifeBuoy, label: "Pedidos de Suporte" },
  { key: "settings", icon: Settings, label: "Definições" },
];

export default function AdminRail({ section, onSectionChange, messageCount, supportCount, isAdmin }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout().finally(() => navigate("/login"));
  };

  const badgeFor = (key) => {
    if (key === "messages") return messageCount;
    if (key === "support") return supportCount;
    return 0;
  };

  const visibleItems = RAIL_ITEMS.filter((item) => item.key !== "settings" || isAdmin);

  return (
    <nav className="ibtm-admin-rail">
      <div className="ibtm-admin-rail-mark">
        <img src={ibtmLogo} alt="IBTM" />
      </div>

      <div className="ibtm-admin-rail-items">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const badge = badgeFor(item.key);
          return (
            <button
              key={item.key}
              type="button"
              className={`ibtm-admin-rail-btn ${section === item.key ? "ibtm-is-active" : ""}`}
              onClick={() => onSectionChange(item.key)}
              title={item.label}
              aria-label={item.label}
            >
              <Icon size={18} />
              {badge > 0 && <span className="ibtm-admin-rail-badge">{badge > 99 ? "99+" : badge}</span>}
            </button>
          );
        })}
      </div>

      <Link to="/home" className="ibtm-admin-rail-btn ibtm-admin-rail-exit" title="Voltar ao Site" aria-label="Voltar ao Site">
        <Home size={18} />
      </Link>

      <button
        type="button"
        className="ibtm-admin-rail-btn ibtm-admin-rail-logout"
        onClick={handleLogout}
        title="Sair"
        aria-label="Sair"
      >
        <LogOut size={18} />
      </button>
    </nav>
  );
}