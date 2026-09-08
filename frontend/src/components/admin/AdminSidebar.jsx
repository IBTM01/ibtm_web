import { useState } from "react";
import {
  User,
  ChevronDown,
  LogOut,
  KeyRound,
  LayoutDashboard,
  FileText,
  Image,
  Sparkles,
  Layers,
  Users2,
  Users,
  Mail,
  Settings,
  CircleDot,
  CheckCircle2,
  AlertCircle,
  Archive as ArchiveIcon,
  Search,
  Palette,
  ShieldCheck,
  Globe,
  LifeBuoy,
  PlayCircle,
} from "lucide-react";
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, CircularProgress } from "@mui/material";

import { changePassword } from "../../api/auth";

// Conteúdo contextual da barra lateral branca, consoante a secção
// activa na barra de ícones — só o esqueleto por agora (nenhum
// número aqui é real, tudo a "0" até ligarmos dados a sério).
const SIDEBAR_CONTENT = {
  overview: {
    heading: "Atalhos",
    groups: [
      {
        label: "Secções",
        items: [
          { key: "overview", icon: LayoutDashboard, label: "Visão Geral", count: null },
          { key: "content", icon: FileText, label: "Conteúdo do Site", count: null },
          { key: "messages", icon: Mail, label: "Mensagens de Contacto", count: 0 },
          { key: "support", icon: LifeBuoy, label: "Pedidos de Suporte", count: 0 },
          { key: "settings", icon: Settings, label: "Definições", count: null },
        ],
      },
    ],
  },
  content: {
    heading: "Conteúdo",
    groups: [
      {
        label: "Páginas",
        items: [
          { key: "sobre", icon: FileText, label: "Sobre Nós", count: null, clickable: true },
          { key: "valores", icon: Sparkles, label: "Valores", count: null, clickable: true },
          { key: "servicos", icon: Layers, label: "Serviços", count: null, clickable: true },
          { key: "equipa", icon: Users2, label: "Nossa Equipa", count: null, clickable: true },
          { key: "galeria", icon: Image, label: "Galeria", count: null, clickable: true },
          { key: "contactos", icon: Mail, label: "Contactos", count: null, clickable: true },
        ],
      },
    ],
  },
  messages: {
    heading: "Mensagens",
    groups: [
      {
        label: "Estado",
        items: [
          { key: "NOVA", icon: CircleDot, label: "Novas", count: 0 },
          { key: "LIDA", icon: CheckCircle2, label: "Lidas", count: 0 },
          { key: "ARQUIVADA", icon: ArchiveIcon, label: "Arquivadas", count: 0 },
        ],
      },
    ],
  },
  support: {
    heading: "Pedidos de Suporte",
    groups: [
      {
        label: "Estado",
        items: [
          { key: "PENDENTE", icon: CircleDot, label: "Pendentes", count: 0 },
          { key: "EM_PROGRESSO", icon: PlayCircle, label: "Em Progresso", count: 0 },
          { key: "CONCLUIDO", icon: CheckCircle2, label: "Concluídos", count: 0 },
        ],
      },
    ],
  },
  settings: {
    heading: "Definições",
    groups: [
      {
        label: "Categorias",
        items: [
          { key: 0, icon: Globe, label: "Geral", count: null },
          { key: 1, icon: Palette, label: "Aparência", count: null },
          { key: 2, icon: Users, label: "Utilizadores", count: null },
          { key: 3, icon: ShieldCheck, label: "Segurança", count: null },
        ],
      },
    ],
  },
};

function ChangePasswordDialog({ open, onClose }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleClose = () => {
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setDone(false);
    onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (newPassword.length < 6) {
      setError("A palavra-passe deve ter pelo menos 6 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("As duas palavras-passe não coincidem.");
      return;
    }

    setError("");
    setSubmitting(true);
    changePassword(newPassword)
      .then(() => setDone(true))
      .catch(() => setError("Não foi possível trocar a palavra-passe. Tenta outra vez."))
      .finally(() => setSubmitting(false));
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Trocar a minha palavra-passe</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
          {done ? (
            <span className="ibtm-admin-form-success">
              <CheckCircle2 size={16} /> Palavra-passe trocada com sucesso.
            </span>
          ) : (
            <>
              <TextField
                label="Nova palavra-passe"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
                fullWidth
                size="small"
                autoFocus
              />
              <TextField
                label="Confirmar palavra-passe"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                fullWidth
                size="small"
              />
              {error && (
                <span className="ibtm-admin-form-error">
                  <AlertCircle size={16} /> {error}
                </span>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button type="button" onClick={handleClose} sx={{ textTransform: "none" }}>
            {done ? "Fechar" : "Cancelar"}
          </Button>
          {!done && (
            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              startIcon={submitting ? <CircularProgress size={14} color="inherit" /> : <KeyRound size={15} />}
              sx={{ textTransform: "none", fontWeight: 700, backgroundColor: "#18181b", "&:hover": { backgroundColor: "#000" } }}
            >
              {submitting ? "A guardar…" : "Trocar"}
            </Button>
          )}
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default function AdminSidebar({
  section,
  onNavigateSection,
  contentPage,
  onSelectContentPage,
  messageFilter,
  onSelectMessageFilter,
  messageCounts,
  supportFilter,
  onSelectSupportFilter,
  supportCounts,
  settingsTab,
  onSelectSettingsTab,
  currentUser,
  onLogout,
}) {
  const [query, setQuery] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const content = SIDEBAR_CONTENT[section];

  const displayName = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Administrador";
  const displayRole = currentUser?.role || currentUser?.loginCode || "";
  const isAdmin = currentUser?.accessLevel === "ADMIN";

  return (
    <aside className="ibtm-admin-sidebar">
      <div className="ibtm-admin-profile-wrap">
        <button type="button" className="ibtm-admin-profile" onClick={() => setProfileMenuOpen((open) => !open)}>
          <span className="ibtm-admin-profile-avatar">
            <User size={18} />
          </span>
          <div className="ibtm-admin-profile-info">
            <strong>{displayName}</strong>
            <small>{displayRole}</small>
          </div>
          <ChevronDown size={16} className="ibtm-admin-profile-chevron" />
        </button>

        {profileMenuOpen && (
          <div className="ibtm-admin-profile-menu">
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                setPasswordDialogOpen(true);
              }}
              className="ibtm-admin-profile-menu-neutral"
            >
              <KeyRound size={14} />
              Trocar palavra-passe
            </button>
            <button type="button" onClick={onLogout}>
              <LogOut size={14} />
              Sair
            </button>
          </div>
        )}
      </div>

      <ChangePasswordDialog open={passwordDialogOpen} onClose={() => setPasswordDialogOpen(false)} />

      <p className="ibtm-admin-sidebar-heading">{content.heading}</p>

      {content.groups.map((group) => (
        <div className="ibtm-admin-sidebar-group" key={group.label}>
          <span className="ibtm-admin-sidebar-group-label">{group.label}</span>

          {group.items
            .filter((item) => !(section === "overview" && item.key === "settings" && !isAdmin))
            .map((item) => {
            const Icon = item.icon;
            const isOverviewItem = section === "overview";
            const isContentItem = section === "content";
            const isMessagesItem = section === "messages";
            const isSupportItem = section === "support";
            const isSettingsItem = section === "settings";
            const isActive =
              (isContentItem && item.key === contentPage) ||
              (isMessagesItem && item.key === messageFilter) ||
              (isSupportItem && item.key === supportFilter) ||
              (isSettingsItem && item.key === settingsTab);
            const count =
              isMessagesItem && messageCounts
                ? messageCounts[item.key] ?? 0
                : isSupportItem && supportCounts
                ? supportCounts[item.key] ?? 0
                : isOverviewItem && item.key === "messages" && messageCounts
                ? messageCounts.NOVA
                : isOverviewItem && item.key === "support" && supportCounts
                ? supportCounts.PENDENTE
                : item.count;

            return (
              <button
                type="button"
                className={`ibtm-admin-sidebar-item ${isActive ? "ibtm-is-active" : ""}`}
                key={item.label}
                disabled={isContentItem && item.clickable === false}
                onClick={() => {
                  if (isOverviewItem) onNavigateSection(item.key);
                  if (isContentItem && item.clickable) onSelectContentPage(item.key);
                  if (isMessagesItem) onSelectMessageFilter(item.key);
                  if (isSupportItem) onSelectSupportFilter(item.key);
                  if (isSettingsItem) onSelectSettingsTab(item.key);
                }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {count !== null && <em>{count}</em>}
              </button>
            );
          })}
        </div>
      ))}

      <div className="ibtm-admin-sidebar-search">
        <Search size={15} />
        <input
          type="text"
          placeholder="Pesquisar"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
    </aside>
  );
}
