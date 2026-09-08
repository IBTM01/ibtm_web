import { useState } from "react";
import { PlayCircle, CheckCircle2, RotateCcw, Trash2, LifeBuoy, Paperclip, ChevronDown } from "lucide-react";

import { exportSupportRequests } from "../../api/supportRequests";
import ExportMenu from "./ExportMenu";

import { resolveUploadUrl } from "../../api/uploads";

const TYPE_LABELS = {
  suporte_tecnico: "Suporte Técnico",
  problema: "Reportar um Problema",
  manutencao: "Pedido de Manutenção",
  duvida_sistema: "Dúvida sobre o Sistema",
  outro: "Outro",
};

const PRODUCT_LABELS = {
  T24: "T24",
  KUKURA: "Kukura Microfinanças",
  OUTRO: "Outro",
};

function formatDate(iso) {
  const date = new Date(iso);
  return date.toLocaleString("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// O cabeçalho (nome, e-mail clicável, empresa, data à direita) fica
// sempre visível e serve de botão para expandir — tudo o resto
// (tipo, assunto, mensagem, anexo, acções) só aparece ao abrir.
function SupportRequestRow({ request, filter, onMarkInProgress, onMarkDone, onReopen, onDelete }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="ibtm-message-card">
      <div className="ibtm-message-card-head" onClick={() => setOpen((v) => !v)}>
        <div>
          <strong>{request.firstName} {request.lastName}</strong>
          <a href={`mailto:${request.email}`} className="ibtm-message-email" onClick={(e) => e.stopPropagation()}>
            {request.email}
          </a>
          <span className="ibtm-support-company">{request.companyName}</span>
        </div>
        <div className="ibtm-message-head-end">
          <span className="ibtm-message-date">{formatDate(request.createdAt)}</span>
          <ChevronDown size={16} className={`ibtm-message-chevron ${open ? "ibtm-is-open" : ""}`} />
        </div>
      </div>

      <div className="ibtm-message-meta" onClick={() => setOpen((v) => !v)} style={{ cursor: "pointer" }}>
        <span className="ibtm-message-type ibtm-message-type-product">{PRODUCT_LABELS[request.product] || request.product}</span>
        {open && <span className="ibtm-message-type">{TYPE_LABELS[request.requestType] || request.requestType}</span>}
        <strong className="ibtm-message-subject">{request.subject}</strong>
      </div>

      {open && (
        <>
          <p className="ibtm-message-body">{request.message}</p>

          {request.attachmentUrl && (
            <a href={resolveUploadUrl(request.attachmentUrl)} target="_blank" rel="noreferrer" className="ibtm-support-attachment-link">
              <Paperclip size={13} /> Ver ficheiro anexado
            </a>
          )}

          <div className="ibtm-message-actions">
            {filter === "PENDENTE" && (
              <button type="button" className="ibtm-message-action" onClick={() => onMarkInProgress(request.id)}>
                <PlayCircle size={14} /> Marcar como Em Progresso
              </button>
            )}

            {filter === "EM_PROGRESSO" && (
              <button type="button" className="ibtm-message-action" onClick={() => onMarkDone(request.id)}>
                <CheckCircle2 size={14} /> Marcar como Concluído
              </button>
            )}

            {filter === "CONCLUIDO" && (
              <button type="button" className="ibtm-message-action" onClick={() => onReopen(request.id)}>
                <RotateCcw size={14} /> Reabrir
              </button>
            )}

            <button type="button" className="ibtm-message-action ibtm-message-action-danger" onClick={() => onDelete(request.id)}>
              <Trash2 size={14} /> Apagar
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// A lista propriamente dita — o Admin.jsx é que vai buscar os
// pedidos e trata das acções, para os números na barra lateral
// (Pendentes/Em Progresso/Concluídos) ficarem sempre correctos,
// mesmo sem mudar de secção.
export default function SupportRequestsEditor({ requests, filter, onMarkInProgress, onMarkDone, onReopen, onDelete }) {
  const visible = requests.filter((request) => request.status === filter);

  if (visible.length === 0) {
    return (
      <div>
        <div className="ibtm-messages-list-head">
          <span />
          <ExportMenu onExport={exportSupportRequests} />
        </div>

        <div className="ibtm-admin-empty">
          <span className="ibtm-admin-empty-icon">
            <LifeBuoy size={26} />
          </span>
          <p>
            {filter === "PENDENTE" && "Ainda sem pedidos pendentes."}
            {filter === "EM_PROGRESSO" && "Ainda sem pedidos em progresso."}
            {filter === "CONCLUIDO" && "Ainda sem pedidos concluídos."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="ibtm-messages-list-head">
        <span />
        <ExportMenu onExport={exportSupportRequests} />
      </div>

      <div className="ibtm-messages-list">
        {visible.map((request) => (
        <SupportRequestRow
          key={request.id}
          request={request}
          filter={filter}
          onMarkInProgress={onMarkInProgress}
          onMarkDone={onMarkDone}
          onReopen={onReopen}
          onDelete={onDelete}
        />
      ))}
      </div>
    </div>
  );
}
