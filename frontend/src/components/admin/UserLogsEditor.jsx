import { useEffect, useState } from "react";
import { LogIn, LogOut, KeyRound, UserPlus, UserCog, UserX, ShieldAlert, AlertCircle, Pencil, PlusCircle, Trash2 } from "lucide-react";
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
  CONTENT_UPDATED: { label: "Conteúdo actualizado", Icon: Pencil, className: "ibtm-log-tag-info" },
  CONTENT_CREATED: { label: "Conteúdo adicionado", Icon: PlusCircle, className: "ibtm-log-tag-success" },
  CONTENT_DELETED: { label: "Conteúdo removido", Icon: Trash2, className: "ibtm-log-tag-danger" },
};

function todayIsoDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatTime(iso) {
  const date = new Date(iso);
  return date.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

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
        <div className="ibtm-log-table-wrap">
          <table className="ibtm-log-table">
            <thead>
              <tr>
                <th>Data/Hora</th>
                <th>Utilizador</th>
                <th>Acção</th>
                <th>Mudanças</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((entry) => {
                const meta = ACTION_META[entry.action] || { label: entry.action, Icon: ShieldAlert, className: "ibtm-log-tag-neutral" };
                const Icon = meta.Icon;
                const hasChange = entry.changeBefore != null && entry.changeAfter != null;
                return (
                  <tr key={entry.id}>
                    <td className="ibtm-log-cell-time">
                      <strong>{formatTime(entry.createdAt)}</strong>
                      <small>{formatDate(entry.createdAt)}</small>
                    </td>
                    <td className="ibtm-log-cell-user">{entry.userName || `Código tentado: ${entry.loginCodeAttempted}`}</td>
                    <td>
                      <span className={`ibtm-log-tag ${meta.className}`}>
                        <Icon size={13} />
                        {meta.label}
                      </span>
                      {hasChange && <small className="ibtm-log-cell-what">{entry.description}</small>}
                    </td>
                    <td className="ibtm-log-cell-changes">
                      {hasChange ? (
                        <>
                          <div className="ibtm-log-change ibtm-log-change-before">
                            <b>Histórico:</b> {entry.changeBefore}
                          </div>
                          <div className="ibtm-log-change ibtm-log-change-after">
                            <b>Informação Actual:</b> {entry.changeAfter}
                          </div>
                        </>
                      ) : (
                        <span className="ibtm-log-plain">{entry.description}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
