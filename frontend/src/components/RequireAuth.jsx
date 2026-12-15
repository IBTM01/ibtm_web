import { Navigate, useLocation } from "react-router-dom";
import { CircularProgress } from "@mui/material";

import { useAuth } from "../context/AuthContext";
import ChangePasswordGate from "../pages/ChangePasswordGate";

export default function RequireAuth({ children }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return (
      <div className="ibtm-admin-loading">
        <CircularProgress size={28} />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user?.mustChangePassword) {
    return <ChangePasswordGate />;
  }

  return children;
}
