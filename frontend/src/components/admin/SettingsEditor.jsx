import { useEffect, useState } from "react";
import { Save, CheckCircle2, AlertCircle } from "lucide-react";
import { Button, CircularProgress, Switch, FormControlLabel } from "@mui/material";

import { getSiteSettings, updateSiteSettings } from "../../api/settings";
import PageBlocksEditor from "./PageBlocksEditor";
import UsersEditor from "./UsersEditor";
import SecurityEditor from "./SecurityEditor";
import UserLogsEditor from "./UserLogsEditor";
import HistoryButton from "./HistoryButton";

export default function SettingsEditor({ activeTab }) {
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getSiteSettings()
      .then((data) => {
        setForm(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  const handleToggleWave = (event) => {
    setForm((current) => ({ ...current, heroShowWave: event.target.checked }));
  };

  const handleSave = () => {
    setStatus("saving");
    updateSiteSettings(form)
      .then((data) => {
        setForm(data);
        setStatus("saved");
        window.setTimeout(() => setStatus("ready"), 2500);
      })
      .catch(() => setStatus("error"));
  };

  const handleRestored = (data) => {
    setForm(data);
    setStatus("saved");
    window.setTimeout(() => setStatus("ready"), 2500);
  };

  if (activeTab === 0) {
    return <PageBlocksEditor />;
  }

  if (activeTab === 2) {
    return <UsersEditor />;
  }

  if (activeTab === 3) {
    return <UserLogsEditor />;
  }

  if (activeTab === 4) {
    return <SecurityEditor />;
  }

  // activeTab === 1 -> Aparência
  if (status === "loading") {
    return (
      <div className="ibtm-admin-empty">
        <CircularProgress size={26} />
        <p>A carregar as definições actuais…</p>
      </div>
    );
  }

  if (status === "error" && !form) {
    return (
      <div className="ibtm-admin-empty">
        <span className="ibtm-admin-empty-icon">
          <AlertCircle size={26} />
        </span>
        <p>Não foi possível ligar ao backend. Verifica se está a correr e acessível.</p>
      </div>
    );
  }

  return (
    <div className="ibtm-admin-form">
      <div className="ibtm-admin-setting-row">
        <div>
          <strong>Onda animada no topo da página principal</strong>
          <p>
            Quando ligada, o fundo do hero mostra a "fita" de partículas em forma de onda, além das
            partículas soltas. Quando desligada, ficam só as partículas soltas a flutuar.
          </p>
        </div>

        <FormControlLabel
          control={<Switch checked={form.heroShowWave} onChange={handleToggleWave} />}
          label={form.heroShowWave ? "Ligada" : "Desligada"}
          labelPlacement="start"
        />
      </div>

      <div className="ibtm-admin-form-actions">
        <Button
          type="button"
          onClick={handleSave}
          variant="contained"
          disabled={status === "saving"}
          startIcon={status === "saving" ? <CircularProgress size={15} color="inherit" /> : <Save size={16} />}
          sx={{
            textTransform: "none",
            fontWeight: 700,
            borderRadius: "10px",
            backgroundColor: "#18181b",
            "&:hover": { backgroundColor: "#000000" },
          }}
        >
          {status === "saving" ? "A guardar…" : "Guardar alterações"}
        </Button>

        <HistoryButton contentType="settings" onRestored={handleRestored} />

        {status === "saved" && (
          <span className="ibtm-admin-form-success">
            <CheckCircle2 size={16} />
            Guardado — já está visível no site.
          </span>
        )}

        {status === "error" && (
          <span className="ibtm-admin-form-error">
            <AlertCircle size={16} />
            Não foi possível guardar. Tenta outra vez.
          </span>
        )}
      </div>
    </div>
  );
}
