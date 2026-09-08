import { useEffect, useState } from "react";
import { LogIn, LogOut, KeyRound, UserPlus, UserCog, UserX, ShieldAlert, AlertCircle } from "lucide-react";
import { TextField, MenuItem, CircularProgress } from "@mui/material";

import { getUserLogs, exportUserLogs } from "../../api/userLogs";
import { getUsers } from "../../api/users";
import ExportMenu from "./ExportMenu";

const ACTION_META = {
  LOGIN_SUCCESS: { label: "Login", Icon: LogIn, className: "ibtm-log-tag-success" },
  LOGIN_FAILED: { label: "Login falhado", Icon: ShieldAlert, className: "ibtm-log-tag-danger" },
  LOGOUT: { label: "Saída", Icon: LogOut, className: "ibtm-log-tag-neutral" },
  PASSWORD_CHANGED: { label: "Palavra-passe trocada", Icon: KeyRound, className: "ibtm-log-tag-info" },
  PASSWORD_RESET: { label: "Palavra-passe reposta", Icon: KeyRound, className: "ibtm-log-tag-warning" },
  USER_CREATED: { label: "Utilizador criado", Icon: UserPlus, className: "ibtm-log-tag-info" },
  USER_UPDATED: { label: "Utilizador editado", Icon: UserCog, className: "ibtm-log-tag-info" },
  USER_DELETED: { label: "Utilizador removido", Icon: UserX, className: "ibtm-log-tag-danger" },
};

function todayIsoDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function formatTime(iso) {
  const date = new Date(iso);
  return date.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

// Aba "Logs de Utilizador" — sempre um único dia de cada vez (nunca
// uma mistura), com um selector de data para ver dias anteriores, e
// um filtro opcional por utilizador. Só um ADMIN vê isto (reforçado
// também no backend).
export default function UserLogsEditor() {
  const [date, setDate] = useState(todayIsoDate());
  const [userId, setUserId] = useState("");
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch(() => {
        // Sem lista de utilizadores, o filtro fica só com "Todos".
      });
  }, []);

  useEffect(() => {
    setStatus("loading");
    getUserLogs(date, userId || undefined)
      .then((data) => {
        setLogs(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [date, userId]);

  return (
    <div className="ibtm-user-logs">
      <div className="ibtm-user-logs-filters">
        <TextField
          label="Dia"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          size="small"
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          select
          label="Utilizador"
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
          size="small"
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="">Todos</MenuItem>
          {users.map((user) => (
            <MenuItem key={user.id} value={user.id}>
              {user.firstName} {user.lastName}
            </MenuItem>
          ))}
        </TextField>

        <div style={{ marginLeft: "auto" }}>
          <ExportMenu onExport={(format) => exportUserLogs(date, userId || undefined, format)} />
        </div>
      </div>

      {status === "loading" && (
        <div className="ibtm-admin-empty">
          <CircularProgress size={26} />
        </div>
      )}

      {status === "error" && (
        <div className="ibtm-admin-empty">
          <span className="ibtm-admin-empty-icon">
            <AlertCircle size={26} />
          </span>
          <p>Não foi possível carregar os logs.</p>
        </div>
      )}

      {status === "ready" && logs.length === 0 && (
        <p className="ibtm-admin-cards-empty">Sem actividade registada neste dia.</p>
      )}

      {status === "ready" && logs.length > 0 && (
        <div className="ibtm-block-list">
          {logs.map((entry) => {
            const meta = ACTION_META[entry.action] || { label: entry.action, Icon: ShieldAlert, className: "ibtm-log-tag-neutral" };
            const Icon = meta.Icon;
            return (
              <div key={entry.id} className="ibtm-block-list-item" style={{ cursor: "default" }}>
                <span className={`ibtm-log-tag ${meta.className}`}>
                  <Icon size={13} />
                  {meta.label}
                </span>
                <div className="ibtm-block-list-info">
                  <strong>{entry.userName || `Código tentado: ${entry.loginCodeAttempted}`}</strong>
                  <small>{entry.description}</small>
                </div>
                <span className="ibtm-log-time">{formatTime(entry.createdAt)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
