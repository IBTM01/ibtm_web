import { User } from "lucide-react";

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
