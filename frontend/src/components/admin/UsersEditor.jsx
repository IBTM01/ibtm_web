import { useEffect, useState } from "react";
import { Plus, Trash2, AlertCircle, CheckCircle2, Pencil, KeyRound, Save, X } from "lucide-react";
import { TextField, Button, CircularProgress, Autocomplete, ToggleButtonGroup, ToggleButton } from "@mui/material";

import { getUsers, getUserRoles, createUser, updateUser, resetUserPassword, deleteUser } from "../../api/users";

const BLANK_FORM = { firstName: "", lastName: "", role: "", accessLevel: "EDITOR" };

const ACCESS_LEVEL_LABELS = {
  ADMIN: "Administrador",
  EDITOR: "Editor",
};

function AccessLevelToggle({ value, onChange }) {
  return (
    <ToggleButtonGroup value={value} exclusive size="small" onChange={(_, next) => next && onChange(next)}>
      <ToggleButton value="EDITOR" sx={{ textTransform: "none" }}>Editor</ToggleButton>
      <ToggleButton value="ADMIN" sx={{ textTransform: "none" }}>Administrador</ToggleButton>
    </ToggleButtonGroup>
  );
}

// Uma linha da lista — normalmente só mostra os dados; ao clicar em
// "Editar" vira um formulário inline, no próprio lugar da linha.
function UserRow({ user, roles, onSave, onResetPassword, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: user.firstName, lastName: user.lastName, role: user.role, accessLevel: user.accessLevel });
  const [saving, setSaving] = useState(false);
  const [resetMessage, setResetMessage] = useState("");

  const handleSave = () => {
    setSaving(true);
    onSave(user.id, form)
      .then(() => setEditing(false))
      .finally(() => setSaving(false));
  };

  const handleReset = () => {
    onResetPassword(user.id).then(() => {
      setResetMessage("Palavra-passe reposta para 123456 — a pessoa vai ter de a trocar ao entrar.");
      window.setTimeout(() => setResetMessage(""), 4000);
    });
  };

  if (editing) {
    return (
      <div className="ibtm-block-list-item ibtm-user-row-editing" style={{ cursor: "default" }}>
        <div className="ibtm-user-edit-fields">
          <TextField label="Nome" value={form.firstName} onChange={(e) => setForm((c) => ({ ...c, firstName: e.target.value }))} size="small" fullWidth />
          <TextField label="Apelido" value={form.lastName} onChange={(e) => setForm((c) => ({ ...c, lastName: e.target.value }))} size="small" fullWidth />
          <Autocomplete
            freeSolo
            options={roles}
            value={form.role}
            onInputChange={(_, value) => setForm((c) => ({ ...c, role: value }))}
            renderInput={(params) => <TextField {...params} label="Cargo" size="small" fullWidth />}
            sx={{ minWidth: 220, flex: 1 }}
          />
          <AccessLevelToggle value={form.accessLevel} onChange={(value) => setForm((c) => ({ ...c, accessLevel: value }))} />
        </div>

        <button type="button" className="ibtm-message-action" onClick={handleSave} disabled={saving}>
          {saving ? <CircularProgress size={13} /> : <Save size={13} />} Guardar
        </button>
        <button type="button" className="ibtm-message-action" onClick={() => setEditing(false)}>
          <X size={13} /> Cancelar
        </button>
      </div>
    );
  }

  return (
    <div className="ibtm-block-list-item" style={{ cursor: "default" }}>
      <span className="ibtm-block-list-icon">{user.loginCode.slice(-2)}</span>
      <div className="ibtm-block-list-info">
        <strong>
          {user.firstName} {user.lastName}
          <span className={`ibtm-user-access-tag ibtm-user-access-${user.accessLevel?.toLowerCase()}`}>
            {ACCESS_LEVEL_LABELS[user.accessLevel] || user.accessLevel}
          </span>
        </strong>
        <small>{user.role} · {user.loginCode}</small>
        {resetMessage && <small className="ibtm-user-reset-msg">{resetMessage}</small>}
      </div>

      <button type="button" className="ibtm-message-action" onClick={() => setEditing(true)}>
        <Pencil size={13} /> Editar
      </button>
      <button type="button" className="ibtm-message-action" onClick={handleReset}>
        <KeyRound size={13} /> Repor palavra-passe
      </button>
      <button type="button" className="ibtm-message-action ibtm-message-action-danger" onClick={() => onDelete(user.id)}>
        <Trash2 size={13} /> Remover
      </button>
    </div>
  );
}

export default function UsersEditor() {
  const [users, setUsers] = useState(null);
  const [roles, setRoles] = useState([]);
  const [status, setStatus] = useState("loading");
  const [form, setForm] = useState(BLANK_FORM);
  const [creating, setCreating] = useState(false);
  const [justCreated, setJustCreated] = useState(null);

  useEffect(() => {
    Promise.all([getUsers(), getUserRoles()])
      .then(([usersData, rolesData]) => {
        setUsers(usersData);
        setRoles(rolesData);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  if (status === "loading") {
    return (
      <div className="ibtm-admin-empty">
        <CircularProgress size={26} />
        <p>A carregar os utilizadores…</p>
      </div>
    );
  }

  if (status === "error" && !users) {
    return (
      <div className="ibtm-admin-empty">
        <span className="ibtm-admin-empty-icon">
          <AlertCircle size={26} />
        </span>
        <p>Não foi possível ligar ao backend. Verifica se está a correr e acessível.</p>
      </div>
    );
  }

  const handleCreate = (event) => {
    event.preventDefault();
    setCreating(true);
    setJustCreated(null);

    createUser(form)
      .then((created) => {
        setUsers((current) => [...current, created]);
        if (!roles.includes(created.role)) setRoles((current) => [...current, created.role]);
        setForm(BLANK_FORM);
        setJustCreated(created);
      })
      .catch(() => {
        // deixa o formulário como estava, para tentar outra vez
      })
      .finally(() => setCreating(false));
  };

  const handleSaveEdit = (id, updates) =>
    updateUser(id, updates).then((updated) => {
      setUsers((current) => current.map((user) => (user.id === id ? updated : user)));
      if (!roles.includes(updated.role)) setRoles((current) => [...current, updated.role]);
    });

  const handleResetPassword = (id) => resetUserPassword(id);

  const handleDelete = (id) => {
    deleteUser(id).then(() => {
      setUsers((current) => current.filter((user) => user.id !== id));
    });
  };

  return (
    <div className="ibtm-users-editor">
      <div className="ibtm-block-form-wrapper">
        <div className="ibtm-block-form-wrapper-head">
          <strong>Criar novo utilizador</strong>
        </div>

        <form className="ibtm-admin-form-grid" onSubmit={handleCreate}>
          <TextField
            label="Nome"
            value={form.firstName}
            onChange={(e) => setForm((current) => ({ ...current, firstName: e.target.value }))}
            required
            fullWidth
            size="small"
          />
          <TextField
            label="Apelido"
            value={form.lastName}
            onChange={(e) => setForm((current) => ({ ...current, lastName: e.target.value }))}
            required
            fullWidth
            size="small"
          />

          <div className="ibtm-admin-form-field-wide">
            <Autocomplete
              freeSolo
              options={roles}
              value={form.role}
              onInputChange={(_, value) => setForm((current) => ({ ...current, role: value }))}
              renderInput={(params) => (
                <TextField {...params} label="Cargo" placeholder="ex: Técnico Programador Júnior em T24" required size="small" />
              )}
            />
          </div>

          <div className="ibtm-block-form-field ibtm-admin-form-field-wide">
            <span className="ibtm-block-form-label">Nível de acesso</span>
            <AccessLevelToggle value={form.accessLevel} onChange={(value) => setForm((current) => ({ ...current, accessLevel: value }))} />
            <p className="ibtm-user-access-hint">
              {form.accessLevel === "ADMIN"
                ? "Vê e mexe em tudo, incluindo Utilizadores e Definições."
                : "Só mexe em Conteúdo do Site, Mensagens de Contacto e Pedidos de Suporte."}
            </p>
          </div>

          <div className="ibtm-admin-form-actions ibtm-admin-form-field-wide">
            <Button
              type="submit"
              variant="contained"
              disabled={creating}
              startIcon={creating ? <CircularProgress size={15} color="inherit" /> : <Plus size={16} />}
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: "10px", backgroundColor: "#18181b", "&:hover": { backgroundColor: "#000" } }}
            >
              {creating ? "A criar…" : "Criar utilizador"}
            </Button>
          </div>
        </form>

        {justCreated && (
          <div className="ibtm-user-created-banner">
            <CheckCircle2 size={18} />
            <div>
              <strong>Utilizador criado — entrega estes dados à pessoa:</strong>
              <p>
                Código de acesso: <code>{justCreated.loginCode}</code> · Palavra-passe: <code>123456</code>{" "}
                (vai ser obrigada a trocar no primeiro login)
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="ibtm-admin-cards-editor-head" style={{ marginTop: 24 }}>
        <span>Utilizadores ({users.length})</span>
      </div>

      {users.length === 0 && <p className="ibtm-admin-cards-empty">Ainda sem utilizadores além deste.</p>}

      <div className="ibtm-block-list">
        {users.map((user) => (
          <UserRow
            key={user.id}
            user={user}
            roles={roles}
            onSave={handleSaveEdit}
            onResetPassword={handleResetPassword}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}
