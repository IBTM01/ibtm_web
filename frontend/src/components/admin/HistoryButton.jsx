import { useState } from "react";
import { History, RotateCcw, AlertCircle } from "lucide-react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, CircularProgress } from "@mui/material";

import { getRevisions, restoreRevision } from "../../api/revisions";

function formatDate(iso) {
  const date = new Date(iso);
  return date.toLocaleString("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// Botão "Histórico" — abre a lista das últimas versões guardadas
// desta secção, com "Restaurar" em cada uma. "onRestored" é chamado
// depois de restaurar com sucesso, para o editor voltar a carregar
// o conteúdo actual.
export default function HistoryButton({ contentType, onRestored }) {
  const [open, setOpen] = useState(false);
  const [revisions, setRevisions] = useState(null);
  const [status, setStatus] = useState("idle");
  const [restoringId, setRestoringId] = useState(null);

  const handleOpen = () => {
    setOpen(true);
    setStatus("loading");
    getRevisions(contentType)
      .then((data) => {
        setRevisions(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  };

  const handleRestore = (revisionId) => {
    setRestoringId(revisionId);
    restoreRevision(contentType, revisionId)
      .then((restored) => {
        setOpen(false);
        onRestored(restored);
      })
      .catch(() => setStatus("error"))
      .finally(() => setRestoringId(null));
  };

  return (
    <>
      <button type="button" className="ibtm-history-btn" onClick={handleOpen}>
        <History size={14} />
        Histórico
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Versões anteriores</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
          {status === "loading" && (
            <div className="ibtm-admin-empty">
              <CircularProgress size={22} />
            </div>
          )}

          {status === "error" && (
            <span className="ibtm-admin-form-error">
              <AlertCircle size={16} /> Não foi possível carregar o histórico.
            </span>
          )}

          {status === "ready" && revisions.length === 0 && (
            <p className="ibtm-admin-cards-empty">Ainda sem versões anteriores guardadas.</p>
          )}

          {status === "ready" &&
            revisions.map((revision) => (
              <div key={revision.id} className="ibtm-history-row">
                <span>{formatDate(revision.createdAt)}</span>
                <button
                  type="button"
                  className="ibtm-message-action"
                  onClick={() => handleRestore(revision.id)}
                  disabled={restoringId === revision.id}
                >
                  {restoringId === revision.id ? <CircularProgress size={13} /> : <RotateCcw size={13} />}
                  Restaurar
                </button>
              </div>
            ))}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button type="button" onClick={() => setOpen(false)} sx={{ textTransform: "none" }}>
            Fechar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
