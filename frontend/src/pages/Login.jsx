import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, Navigate } from "react-router-dom";
import { LogIn, AlertCircle, CheckCircle2, UserPlus } from "lucide-react";
import { TextField, Button, CircularProgress } from "@mui/material";

import { useAuth } from "../context/AuthContext";
import { usersExist, createUser } from "../api/users";
import AuthLayout from "../components/AuthLayout";

// Formulário de criar o primeiro administrador — só aparece quando
// ainda não existe NENHUM utilizador no sistema (verificado por
// GET /api/users/exists, sem exigir sessão). Depois de criado,
// mostra o código gerado e deixa a pessoa entrar já com ele.
function FirstUserSetup({ onCreated }) {
  const { t } = useTranslation();
  const [form, setForm] = useState({ firstName: "", lastName: "", role: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    createUser(form)
      .then((created) => onCreated(created))
      .catch(() => setError(t("auth.setup.error")))
      .finally(() => setSubmitting(false));
  };

  return (
    <form className="ibtm-login-form" onSubmit={handleSubmit}>
      <h1>{t("auth.setup.title")}</h1>
      <p className="ibtm-login-sub">{t("auth.setup.subtitle")}</p>

      <TextField label={t("auth.setup.firstName")} value={form.firstName} onChange={(e) => setForm((c) => ({ ...c, firstName: e.target.value }))} required fullWidth size="small" variant="standard" autoFocus />
      <TextField label={t("auth.setup.lastName")} value={form.lastName} onChange={(e) => setForm((c) => ({ ...c, lastName: e.target.value }))} required fullWidth size="small" variant="standard" />
      <TextField label={t("auth.setup.role")} value={form.role} onChange={(e) => setForm((c) => ({ ...c, role: e.target.value }))} required fullWidth size="small" variant="standard" />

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
        startIcon={submitting ? <CircularProgress size={15} color="inherit" /> : <UserPlus size={16} />}
        sx={{ textTransform: "none", fontWeight: 700, borderRadius: "10px", backgroundColor: "#052E5E", "&:hover": { backgroundColor: "#031F42" } }}
      >
        {submitting ? t("auth.setup.submitting") : t("auth.setup.submit")}
      </Button>
    </form>
  );
}

export default function Login() {
  const { t } = useTranslation();
  const { user, status: authStatus, login } = useAuth();
  const navigate = useNavigate();

  const [checkingUsers, setCheckingUsers] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [justCreated, setJustCreated] = useState(null);

  const [loginCode, setLoginCode] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    usersExist()
      .then((exists) => setNeedsSetup(!exists))
      .catch(() => setNeedsSetup(false))
      .finally(() => setCheckingUsers(false));
  }, []);

  // Já com sessão válida — não faz sentido mostrar o login outra vez.
  if (authStatus === "authenticated" && user) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    login(loginCode.trim(), password)
      .then(() => navigate("/admin"))
      .catch((err) => {
        setError(err?.response?.data?.error || t("auth.login.error"));
      })
      .finally(() => setSubmitting(false));
  };

  if (checkingUsers) {
    return (
      <AuthLayout>
        <div className="ibtm-login-loading">
          <CircularProgress size={26} />
        </div>
      </AuthLayout>
    );
  }

  if (needsSetup && !justCreated) {
    return (
      <AuthLayout>
        <FirstUserSetup
          onCreated={(created) => {
            setJustCreated(created);
            setNeedsSetup(false);
            setLoginCode(created.loginCode);
          }}
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <form className="ibtm-login-form" onSubmit={handleSubmit}>
        <h1>{t("auth.login.title")}</h1>

        {justCreated && (
          <p className="ibtm-login-success">
            <CheckCircle2 size={16} />
            <span>{t("auth.login.createdSuccess", { code: justCreated.loginCode })}</span>
          </p>
        )}

        <TextField
          label={t("auth.login.loginCode")}
          placeholder="IBTM01"
          value={loginCode}
          onChange={(event) => setLoginCode(event.target.value)}
          required
          fullWidth
          size="small"
          variant="standard"
          autoFocus
        />

        <TextField
          label={t("auth.login.password")}
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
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
          startIcon={submitting ? <CircularProgress size={15} color="inherit" /> : <LogIn size={16} />}
          sx={{
            textTransform: "none",
            fontWeight: 700,
            borderRadius: "10px",
            backgroundColor: "#052E5E",
            "&:hover": { backgroundColor: "#031F42" },
          }}
        >
          {submitting ? t("auth.login.submitting") : t("auth.login.submit")}
        </Button>
      </form>
    </AuthLayout>
  );
}
