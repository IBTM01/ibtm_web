import { useEffect, useState } from "react";
import { KeyRound, Save, CheckCircle2, AlertCircle, Monitor, LogOut } from "lucide-react";
import { TextField, Button, CircularProgress } from "@mui/material";

import { changePassword } from "../../api/auth";
import { getSessions, revokeSession } from "../../api/auth";

function formatDate(iso) {
  const date = new Date(iso);
  return date.toLocaleString("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function ChangeOwnPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState("idle"); // idle | saving | saved | error
  const [error, setError] = useState("");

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
    setStatus("saving");
    changePassword(newPassword)
      .then(() => {
        setStatus("saved");
        setNewPassword("");
        setConfirmPassword("");
        window.setTimeout(() => setStatus("idle"), 2500);
      })
      .catch(() => {
        setError("Não foi possível trocar a palavra-passe. Tenta outra vez.");
        setStatus("error");
      });
  };

  return (
    <div className="ibtm-security-card">
      <div className="ibtm-security-card-head">
        <strong>Trocar a minha palavra-passe</strong>
        <p>Podes trocar a tua palavra-passe a qualquer momento, mesmo sem teres sido forçado a isso.</p>
      </div>

      <form className="ibtm-admin-form-grid" onSubmit={handleSubmit}>
        <TextField
          label="Nova palavra-passe"
          type="password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
          fullWidth
          size="small"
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

        <div className="ibtm-admin-form-actions ibtm-admin-form-field-wide">
          <Button
            type="submit"
            variant="contained"
            disabled={status === "saving"}
            startIcon={status === "saving" ? <CircularProgress size={15} color="inherit" /> : <KeyRound size={16} />}
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: "10px", backgroundColor: "#18181b", "&:hover": { backgroundColor: "#000" } }}
          >
            {status === "saving" ? "A guardar…" : "Trocar palavra-passe"}
          </Button>

          {status === "saved" && (
            <span className="ibtm-admin-form-success">
              <CheckCircle2 size={16} /> Palavra-passe trocada com sucesso.
            </span>
          )}

          {error && (
            <span className="ibtm-admin-form-error">
              <AlertCircle size={16} /> {error}
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

function ActiveSessions() {
  const [sessions, setSessions] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getSessions()
      .then((data) => {
        setSessions(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  const handleRevoke = (id) => {
    revokeSession(id).then(() => {
      setSessions((current) => current.filter((session) => session.id !== id));
    });
  };

  if (status === "loading") {
    return (
      <div className="ibtm-admin-empty">
        <CircularProgress size={22} />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="ibtm-admin-empty">
        <span className="ibtm-admin-empty-icon">
          <AlertCircle size={22} />
        </span>
        <p>Não foi possível carregar as sessões activas.</p>
      </div>
    );
  }

  return (
    <div className="ibtm-security-card">
      <div className="ibtm-security-card-head">
        <strong>Sessões activas</strong>
        <p>Todos os acessos à Administração que continuam com sessão aberta neste momento.</p>
      </div>

      {sessions.length === 0 ? (
        <p className="ibtm-admin-cards-empty">Nenhuma sessão activa.</p>
      ) : (
        <div className="ibtm-block-list">
          {sessions.map((session) => (
            <div key={session.id} className="ibtm-block-list-item" style={{ cursor: "default" }}>
              <span className="ibtm-block-list-icon">
                <Monitor size={16} />
              </span>
              <div className="ibtm-block-list-info">
                <strong>
                  {session.userFirstName} {session.userLastName}
                  {session.isCurrent && <span className="ibtm-security-current-tag">Esta sessão</span>}
                </strong>
                <small>{session.userLoginCode} · desde {formatDate(session.createdAt)}</small>
              </div>

              {!session.isCurrent && (
                <button type="button" className="ibtm-message-action ibtm-message-action-danger" onClick={() => handleRevoke(session.id)}>
                  <LogOut size={13} /> Terminar sessão
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// A aba "Segurança" das Definições — trocar a própria palavra-passe
// a qualquer momento (não só quando forçado), e ver/terminar
// sessões activas de qualquer utilizador. Sem palavra-passes
// visíveis nem histórico de tentativas por agora — fica para uma
// fase mais avançada, se vier a ser preciso.
export default function SecurityEditor() {
  return (
    <div className="ibtm-security-editor">
      <ChangeOwnPassword />
      <ActiveSessions />
    </div>
  );
}
