import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, Tab } from "@mui/material";

import AdminRail from "../components/admin/AdminRail";
import AdminSidebar from "../components/admin/AdminSidebar";
import AboutContentEditor from "../components/admin/AboutContentEditor";
import ValuesContentEditor from "../components/admin/ValuesContentEditor";
import ServicesContentEditor from "../components/admin/ServicesContentEditor";
import TeamContentEditor from "../components/admin/TeamContentEditor";
import GalleryEditor from "../components/admin/GalleryEditor";
import ContactMessagesEditor from "../components/admin/ContactMessagesEditor";
import ContactContentEditor from "../components/admin/ContactContentEditor";
import SupportRequestsEditor from "../components/admin/SupportRequestsEditor";
import SettingsEditor from "../components/admin/SettingsEditor";
import { getContactMessages, updateContactMessageStatus, deleteContactMessage } from "../api/contactMessages";
import { getSupportRequests, updateSupportRequestStatus, deleteSupportRequest } from "../api/supportRequests";
import { getSiteSettings } from "../api/settings";
import { getGalleryItems } from "../api/gallery";
import { getPageBlocks } from "../api/pageBlocks";
import { getTeamContent } from "../api/team";
import { useAuth } from "../context/AuthContext";

const SECTION_META = {
  overview: {
    title: "Visão Geral",
    subtitle: "Resumo da actividade do site",
  },
  content: {
    title: "Conteúdo do Site",
    subtitle: "Edita o texto que aparece nas páginas públicas",
  },
  messages: {
    title: "Mensagens de Contacto",
    subtitle: "Pedidos enviados através do formulário do site",
  },
  support: {
    title: "Pedidos de Suporte",
    subtitle: "Pedidos enviados através da página de Suporte",
  },
  settings: {
    title: "Definições",
    subtitle: "Configurações gerais da Administração",
  },
};

const CONTENT_PAGE_META = {
  sobre: { title: "Sobre Nós" },
  valores: { title: "Valores" },
  servicos: { title: "Serviços" },
  equipa: { title: "Nossa Equipa" },
  galeria: { title: "Galeria" },
  contactos: { title: "Contactos" },
};

// As abas de topo de cada página de conteúdo — ficam na zona fixa,
// nunca fazem scroll. Só as páginas que precisam de mais do que um
// grupo de campos têm abas (Serviços e Nossa Equipa não têm).
const CONTENT_PAGE_TABS = {
  sobre: ["Quem Somos", "Visão Geral"],
  valores: ["Visão & Missão", "Palavras"],
  galeria: ["Fotos", "Vídeos"],
};

// As "Definições" também têm abas de topo, tal como o Conteúdo —
// mesma zona fixa, mesmo mecanismo.
const SETTINGS_TABS = ["Geral", "Aparência", "Utilizadores", "Logs de Utilizador", "Segurança"];

export default function Admin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [section, setSection] = useState("overview");

  // Um EDITOR nunca deve ficar em "Definições" — mesmo que lá
  // chegasse por engano (ex: um separador ainda aberto de quando
  // era ADMIN), volta sempre para a Visão Geral.
  useEffect(() => {
    if (section === "settings" && user && user.accessLevel !== "ADMIN") {
      setSection("overview");
    }
  }, [section, user]);
  const [contentPage, setContentPage] = useState("sobre");
  const [pageTab, setPageTab] = useState(0);
  const [messages, setMessages] = useState([]);
  const [messageFilter, setMessageFilter] = useState("NOVA");
  const [supportRequests, setSupportRequests] = useState([]);
  const [supportFilter, setSupportFilter] = useState("PENDENTE");
  const [overviewStats, setOverviewStats] = useState({ visitCount: 0, galleryCount: 0, blocksCount: 0, teamCount: 0 });

  // Números reais para a Visão Geral — visitas, itens da galeria,
  // secções personalizadas, membros da equipa. Cada um vem de um
  // endpoint que já existia; só juntamos aqui.
  useEffect(() => {
    Promise.all([
      getSiteSettings().catch(() => ({ visitCount: 0 })),
      getGalleryItems().catch(() => []),
      getPageBlocks().catch(() => []),
      getTeamContent().catch(() => ({ members: [] })),
    ]).then(([settings, gallery, blocks, team]) => {
      setOverviewStats({
        visitCount: settings.visitCount || 0,
        galleryCount: gallery.length,
        blocksCount: blocks.length,
        teamCount: team.members?.length || 0,
      });
    });
  }, []);

  // As mensagens são carregadas uma vez, aqui em cima — assim os
  // números "Novas/Lidas/Arquivadas" na barra lateral ficam sempre
  // correctos, mesmo antes de abrir a secção "Mensagens".
  useEffect(() => {
    getContactMessages()
      .then(setMessages)
      .catch(() => {
        // Backend indisponível — a contagem fica a 0 em vez de rebentar.
      });
  }, []);

  // Mesma ideia para os pedidos de suporte.
  useEffect(() => {
    getSupportRequests()
      .then(setSupportRequests)
      .catch(() => {
        // Backend indisponível — a contagem fica a 0 em vez de rebentar.
      });
  }, []);

  const messageCounts = messages.reduce(
    (acc, message) => ({ ...acc, [message.status]: (acc[message.status] || 0) + 1 }),
    { NOVA: 0, LIDA: 0, ARQUIVADA: 0 }
  );

  const supportCounts = supportRequests.reduce(
    (acc, request) => ({ ...acc, [request.status]: (acc[request.status] || 0) + 1 }),
    { PENDENTE: 0, EM_PROGRESSO: 0, CONCLUIDO: 0 }
  );

  const setMessageStatus = (id, status) => {
    updateContactMessageStatus(id, status).then((updated) => {
      setMessages((current) => current.map((message) => (message.id === id ? updated : message)));
    });
  };

  const handleDeleteMessage = (id) => {
    deleteContactMessage(id).then(() => {
      setMessages((current) => current.filter((message) => message.id !== id));
    });
  };

  const setSupportStatus = (id, status) => {
    updateSupportRequestStatus(id, status).then((updated) => {
      setSupportRequests((current) => current.map((request) => (request.id === id ? updated : request)));
    });
  };

  const handleDeleteSupportRequest = (id) => {
    deleteSupportRequest(id).then(() => {
      setSupportRequests((current) => current.filter((request) => request.id !== id));
    });
  };

  // Ao trocar de página de conteúdo (ex: Sobre Nós -> Valores),
  // volta sempre à primeira aba dessa página.
  const handleSelectContentPage = (page) => {
    setContentPage(page);
    setPageTab(0);
  };

  // Os "Atalhos" (Visão Geral) navegam para qualquer secção da
  // barra de ícones — volta sempre à primeira aba/página dessa
  // secção, tal como acontece ao trocar de página de conteúdo.
  const handleNavigateSection = (key) => {
    setSection(key);
    setPageTab(0);
    if (key === "content") setContentPage("sobre");
  };

  const handleLogout = () => {
    logout().finally(() => navigate("/login"));
  };

  const meta =
    section === "content" ? CONTENT_PAGE_META[contentPage] : SECTION_META[section];
  const tabs =
    section === "content" ? CONTENT_PAGE_TABS[contentPage] : section === "settings" ? SETTINGS_TABS : null;

  return (
    <div className="ibtm-admin">
      <AdminRail
        section={section}
        onSectionChange={setSection}
        messageCount={messageCounts.NOVA}
        supportCount={supportCounts.PENDENTE}
        isAdmin={user?.accessLevel === "ADMIN"}
      />
      <AdminSidebar
        section={section}
        onNavigateSection={handleNavigateSection}
        contentPage={contentPage}
        onSelectContentPage={handleSelectContentPage}
        messageFilter={messageFilter}
        onSelectMessageFilter={setMessageFilter}
        messageCounts={messageCounts}
        supportFilter={supportFilter}
        onSelectSupportFilter={setSupportFilter}
        supportCounts={supportCounts}
        settingsTab={pageTab}
        onSelectSettingsTab={setPageTab}
        currentUser={user}
        onLogout={handleLogout}
      />

      <main className="ibtm-admin-main">
        {/* Zona fixa — título e (se existirem) as abas da página.
            Nunca faz scroll, esteja o conteúdo em baixo do tamanho
            que for. */}
        <div className="ibtm-admin-main-sticky">
          <div className="ibtm-admin-header">
            <h1>{meta.title}</h1>
            {meta.subtitle && <p>{meta.subtitle}</p>}
          </div>

          {tabs && (
            <Tabs
              value={pageTab}
              onChange={(_, value) => setPageTab(value)}
              sx={{ minHeight: 0 }}
            >
              {tabs.map((label) => (
                <Tab
                  key={label}
                  label={label}
                  sx={{ textTransform: "none", fontWeight: 700, minHeight: 0, padding: "10px 4px", marginRight: "26px" }}
                />
              ))}
            </Tabs>
          )}
        </div>

        {/* Zona com scroll — só isto é que desliza. */}
        <div className="ibtm-admin-main-scroll">
          {section === "overview" && (
            <>
              <div className="ibtm-admin-stats">
                <div className="ibtm-admin-stat-card">
                  <span className="ibtm-admin-stat-label">Mensagens Recebidas</span>
                  <span className="ibtm-admin-stat-value">{messageCounts.NOVA}</span>
                  <button type="button" className="ibtm-admin-stat-link" onClick={() => handleNavigateSection("messages")}>
                    Ver mensagens →
                  </button>
                </div>

                <div className="ibtm-admin-stat-card">
                  <span className="ibtm-admin-stat-label">Visitas ao Site</span>
                  <span className="ibtm-admin-stat-value">{overviewStats.visitCount}</span>
                  <span className="ibtm-admin-stat-hint">desde sempre</span>
                </div>

                <div className="ibtm-admin-stat-card">
                  <span className="ibtm-admin-stat-label">Pedidos de Suporte</span>
                  <span className="ibtm-admin-stat-value">{supportCounts.PENDENTE}</span>
                  <button type="button" className="ibtm-admin-stat-link" onClick={() => handleNavigateSection("support")}>
                    Ver pedidos →
                  </button>
                </div>
              </div>

              <div className="ibtm-admin-content-summary">
                <h3>Conteúdo do site</h3>
                <div className="ibtm-admin-content-summary-grid">
                  <div className="ibtm-admin-content-summary-item">
                    <span className="ibtm-admin-content-summary-value">{overviewStats.galleryCount}</span>
                    <span className="ibtm-admin-content-summary-label">Itens na Galeria</span>
                  </div>
                  <div className="ibtm-admin-content-summary-item">
                    <span className="ibtm-admin-content-summary-value">{overviewStats.teamCount}</span>
                    <span className="ibtm-admin-content-summary-label">Membros da Equipa</span>
                  </div>
                  <div className="ibtm-admin-content-summary-item">
                    <span className="ibtm-admin-content-summary-value">{overviewStats.blocksCount}</span>
                    <span className="ibtm-admin-content-summary-label">Secções Personalizadas</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {section === "content" && contentPage === "sobre" && <AboutContentEditor activeTab={pageTab} />}
          {section === "content" && contentPage === "valores" && <ValuesContentEditor activeTab={pageTab} />}
          {section === "content" && contentPage === "servicos" && <ServicesContentEditor />}
          {section === "content" && contentPage === "equipa" && <TeamContentEditor />}
          {section === "content" && contentPage === "galeria" && <GalleryEditor activeTab={pageTab} />}
          {section === "content" && contentPage === "contactos" && <ContactContentEditor />}

          {section === "messages" && (
            <ContactMessagesEditor
              messages={messages}
              filter={messageFilter}
              onMarkRead={(id) => setMessageStatus(id, "LIDA")}
              onArchive={(id) => setMessageStatus(id, "ARQUIVADA")}
              onRestore={(id) => setMessageStatus(id, "NOVA")}
              onDelete={handleDeleteMessage}
            />
          )}

          {section === "support" && (
            <SupportRequestsEditor
              requests={supportRequests}
              filter={supportFilter}
              onMarkInProgress={(id) => setSupportStatus(id, "EM_PROGRESSO")}
              onMarkDone={(id) => setSupportStatus(id, "CONCLUIDO")}
              onReopen={(id) => setSupportStatus(id, "PENDENTE")}
              onDelete={handleDeleteSupportRequest}
            />
          )}

          {section === "settings" && <SettingsEditor activeTab={pageTab} />}
        </div>
      </main>
    </div>
  );
}
