import { Navigate } from "react-router-dom";
import { CircularProgress } from "@mui/material";

import { useAuth } from "../context/AuthContext";
import ChangePasswordGate from "../pages/ChangePasswordGate";

// Envolve a página /admin — três estados possíveis:
//   loading         -> ainda a verificar se o token guardado é válido
//   unauthenticated -> manda para /login
//   authenticated   -> mostra a Administração, a não ser que a
//                       pessoa ainda tenha de trocar a palavra-passe
export default function RequireAuth({ children }) {
  const { user, status } = useAuth();

  if (status === "loading") {
    return (
      <div className="ibtm-admin-loading">
        <CircularProgress size={28} />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (user?.mustChangePassword) {
    return <ChangePasswordGate />;
  }

  return children;
}
