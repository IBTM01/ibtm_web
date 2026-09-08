import { useState } from "react";
import { useTranslation } from "react-i18next";
import { KeyRound, AlertCircle } from "lucide-react";
import { TextField, Button, CircularProgress } from "@mui/material";

import { useAuth } from "../context/AuthContext";
import { changePassword } from "../api/auth";
import AuthLayout from "../components/AuthLayout";

// Aparece em vez da Administração sempre que "mustChangePassword"
// estiver ligado (sempre verdade logo após um utilizador ser
// criado, com a palavra-passe por omissão "123456") — bloqueia até
// a pessoa escolher uma palavra-passe própria.
export default function ChangePasswordGate() {
  const { t } = useTranslation();
  const { markPasswordChanged } = useAuth();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (newPassword.length < 6) {
      setError(t("auth.changePassword.errorLength"));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t("auth.changePassword.errorMismatch"));
      return;
    }

    setSubmitting(true);
    setError("");

    changePassword(newPassword)
      .then(() => markPasswordChanged())
      .catch(() => setError(t("auth.changePassword.errorGeneric")))
      .finally(() => setSubmitting(false));
  };

  return (
    <AuthLayout>
      <form className="ibtm-login-form" onSubmit={handleSubmit}>
        <h1>{t("auth.changePassword.title")}</h1>
        <p className="ibtm-login-sub">{t("auth.changePassword.subtitle")}</p>

        <TextField
          label={t("auth.changePassword.newPassword")}
          type="password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
          fullWidth
          size="small"
          variant="standard"
          autoFocus
        />

        <TextField
          label={t("auth.changePassword.confirmPassword")}
          type="password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
          fullWidth
          size="small"
          variant="standard"
        />

        {error && (
          <p className="ibtm-login-error">
            <AlertCircle size={16} />
            {error}
          </p>
        )}

        <Button
          type="submit"
          variant="contained"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={15} color="inherit" /> : <KeyRound size={16} />}
          sx={{
            textTransform: "none",
            fontWeight: 700,
            borderRadius: "10px",
            backgroundColor: "#052E5E",
            "&:hover": { backgroundColor: "#031F42" },
          }}
        >
          {submitting ? t("auth.changePassword.submitting") : t("auth.changePassword.submit")}
        </Button>
      </form>
    </AuthLayout>
  );
}
