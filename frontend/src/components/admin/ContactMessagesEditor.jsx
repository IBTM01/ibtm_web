import { useState } from "react";
import { Mail, Archive, RotateCcw, Trash2, Inbox, ChevronDown } from "lucide-react";

import { exportContactMessages } from "../../api/contactMessages";
import ExportMenu from "./ExportMenu";

const TYPE_LABELS = {
  duvida: "Dúvida",
  sugestao: "Sugestão",
  reclamacao: "Reclamação",
  elogio: "Elogio",
  suporte: "Suporte Técnico",
};

function formatDate(iso) {
  const date = new Date(iso);
  return date.toLocaleString("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// O cabeçalho (nome, e-mail clicável, data à direita) fica sempre
// visível e serve de botão para expandir — a mensagem e as acções
// só aparecem ao abrir.
function ContactMessageRow({ message, filter, onMarkRead, onArchive, onRestore, onDelete }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="ibtm-message-card">
      <div className="ibtm-message-card-head" onClick={() => setOpen((v) => !v)}>
        <div>
          <strong>{message.name}</strong>
          <a href={`mailto:${message.email}`} className="ibtm-message-email" onClick={(e) => e.stopPropagation()}>
            {message.email}
          </a>
        </div>
        <div className="ibtm-message-head-end">
          <span className="ibtm-message-date">{formatDate(message.createdAt)}</span>
          <ChevronDown size={16} className={`ibtm-message-chevron ${open ? "ibtm-is-open" : ""}`} />
        </div>
      </div>

      <div className="ibtm-message-meta" onClick={() => setOpen((v) => !v)} style={{ cursor: "pointer" }}>
        <span className="ibtm-message-type">{TYPE_LABELS[message.messageType] || message.messageType}</span>
        <strong className="ibtm-message-subject">{message.subject}</strong>
      </div>

      {open && (
        <>
          <p className="ibtm-message-body">{message.message}</p>

          <div className="ibtm-message-actions">
            {filter === "NOVA" && (
              <button type="button" className="ibtm-message-action" onClick={() => onMarkRead(message.id)}>
                <Mail size={14} /> Marcar como lida
              </button>
            )}

            {filter !== "ARQUIVADA" && (
              <button type="button" className="ibtm-message-action" onClick={() => onArchive(message.id)}>
                <Archive size={14} /> Arquivar
              </button>
            )}

            {filter === "ARQUIVADA" && (
              <button type="button" className="ibtm-message-action" onClick={() => onRestore(message.id)}>
                <RotateCcw size={14} /> Restaurar
              </button>
            )}

            <button type="button" className="ibtm-message-action ibtm-message-action-danger" onClick={() => onDelete(message.id)}>
              <Trash2 size={14} /> Apagar
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// A lista propriamente dita — o Admin.jsx é que vai buscar as
// mensagens e trata das acções, para os números na barra lateral
// (Novas/Lidas/Arquivadas) ficarem sempre correctos, mesmo sem
// mudar de secção.
export default function ContactMessagesEditor({ messages, filter, onMarkRead, onArchive, onRestore, onDelete }) {
  const visible = messages.filter((message) => message.status === filter);

  if (visible.length === 0) {
    return (
      <div>
        <div className="ibtm-messages-list-head">
          <span />
          <ExportMenu onExport={exportContactMessages} />
        </div>

        <div className="ibtm-admin-empty">
          <span className="ibtm-admin-empty-icon">
            <Inbox size={26} />
          </span>
          <p>
            {filter === "NOVA" && "Ainda sem mensagens novas."}
            {filter === "LIDA" && "Ainda sem mensagens lidas."}
            {filter === "ARQUIVADA" && "Ainda sem mensagens arquivadas."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="ibtm-messages-list-head">
        <span />
        <ExportMenu onExport={exportContactMessages} />
      </div>

      <div className="ibtm-messages-list">
        {visible.map((message) => (
        <ContactMessageRow
          key={message.id}
          message={message}
          filter={filter}
          onMarkRead={onMarkRead}
          onArchive={onArchive}
          onRestore={onRestore}
          onDelete={onDelete}
        />
      ))}
      </div>
    </div>
  );
}
