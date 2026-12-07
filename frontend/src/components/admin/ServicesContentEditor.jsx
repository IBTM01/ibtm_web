import { useEffect, useState } from "react";
import { Save, CheckCircle2, AlertCircle, Plus, Trash2 } from "lucide-react";
import { Button, CircularProgress, MenuItem } from "@mui/material";
import TextField from "./LockedTextField";

import { getServicesContent, updateServicesContent } from "../../api/services";
import { SERVICE_ICONS } from "../../config/serviceIcons";
import HistoryButton from "./HistoryButton";
import EnTextField from "./EnTextField";

let nextTempKey = 1;
function blankItem() {
  return { tempKey: `new-${nextTempKey++}`, label: "", icon: SERVICE_ICONS[0].value };
}

export default function ServicesContentEditor() {
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getServicesContent()
      .then((data) => {
        setForm({ ...data, items: data.items.map((item) => ({ ...item, tempKey: `existing-${item.id}` })) });
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  const handleFieldChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleItemChange = (tempKey, field, value) => {
    setForm((current) => ({
      ...current,
      items: current.items.map((item) => (item.tempKey === tempKey ? { ...item, [field]: value } : item)),
    }));
  };

  const addItem = () => {
    setForm((current) => ({ ...current, items: [...current.items, blankItem()] }));
  };

  const removeItem = (tempKey) => {
    setForm((current) => ({ ...current, items: current.items.filter((item) => item.tempKey !== tempKey) }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setStatus("saving");

    const payload = { ...form, items: form.items.map(({ tempKey, ...item }) => item) };

    updateServicesContent(payload)
      .then((data) => {
        setForm({ ...data, items: data.items.map((item) => ({ ...item, tempKey: `existing-${item.id}` })) });
        setStatus("saved");
        window.setTimeout(() => setStatus("ready"), 2500);
      })
      .catch(() => setStatus("error"));
  };

  const handleRestored = (data) => {
    setForm({ ...data, items: data.items.map((item) => ({ ...item, tempKey: `existing-${item.id}` })) });
    setStatus("saved");
    window.setTimeout(() => setStatus("ready"), 2500);
  };

  if (status === "loading") {
    return (
      <div className="ibtm-admin-empty">
        <CircularProgress size={26} />
        <p>A carregar o conteúdo actual…</p>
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
    <form className="ibtm-admin-form" onSubmit={handleSubmit}>
      <div className="ibtm-admin-form-grid">
        <TextField
          name="eyebrow"
          label="Etiqueta (eyebrow)"
          value={form.eyebrow}
          onChange={handleFieldChange}
          fullWidth
          size="small"
        />
        <TextField
          name="title"
          label="Título"
          value={form.title}
          onChange={handleFieldChange}
          fullWidth
          size="small"
        />
        <EnTextField name="eyebrowEn" label="Etiqueta (eyebrow)" value={form.eyebrowEn || ""} onChange={handleFieldChange} />
        <EnTextField name="titleEn" label="Título" value={form.titleEn || ""} onChange={handleFieldChange} />
      </div>

      <div className="ibtm-admin-cards-editor">
        <div className="ibtm-admin-cards-editor-head">
          <span>Serviços ({form.items.length})</span>
          <Button
            type="button"
            onClick={addItem}
            startIcon={<Plus size={15} />}
            sx={{ textTransform: "none", fontWeight: 700, fontSize: "13px" }}
          >
            Adicionar serviço
          </Button>
        </div>

        {form.items.length === 0 && (
          <p className="ibtm-admin-cards-empty">Nenhum serviço — clica em "Adicionar serviço" para criar um.</p>
        )}

        <div className="ibtm-admin-service-list">
          {form.items.map((item) => (
            <div className="ibtm-admin-service-row" key={item.tempKey}>
              <TextField
                select
                value={item.icon || SERVICE_ICONS[0].value}
                onChange={(event) => handleItemChange(item.tempKey, "icon", event.target.value)}
                size="small"
                sx={{ minWidth: 150 }}
              >
                {SERVICE_ICONS.map((option) => {
                  const OptionIcon = option.Icon;
                  return (
                    <MenuItem key={option.value} value={option.value}>
                      <span className="ibtm-admin-icon-option">
                        <OptionIcon size={15} />
                        {option.label}
                      </span>
                    </MenuItem>
                  );
                })}
              </TextField>

              <TextField
                value={item.label}
                onChange={(event) => handleItemChange(item.tempKey, "label", event.target.value)}
                size="small"
                fullWidth
                placeholder="Nome do serviço"
              />

              <EnTextField
                label="Serviço"
                value={item.labelEn || ""}
                onChange={(event) => handleItemChange(item.tempKey, "labelEn", event.target.value)}
              />

              <button type="button" className="ibtm-admin-word-remove" onClick={() => removeItem(item.tempKey)} aria-label="Remover">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="ibtm-admin-form-actions">
        <Button
          type="submit"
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

        <HistoryButton contentType="services" onRestored={handleRestored} />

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
    </form>
  );
}
