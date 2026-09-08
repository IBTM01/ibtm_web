import { User } from "lucide-react";

// Título muda consoante a secção activa — recebido do Admin.jsx.
// O utilizador é só um placeholder visual por agora (sem sessão
// ligada ainda).
export default function AdminTopbar({ title }) {
  return (
    <header className="ibtm-admin-topbar">
      <h1>{title}</h1>

      <div className="ibtm-admin-topbar-user">
        <span className="ibtm-admin-topbar-avatar">
          <User size={16} />
        </span>
        <span>Administrador</span>
      </div>
    </header>
  );
}
