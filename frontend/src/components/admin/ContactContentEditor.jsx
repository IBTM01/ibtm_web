import { Fragment, useEffect, useState } from "react";
import { Save, CheckCircle2, AlertCircle, Plus, Trash2 } from "lucide-react";
import { Button, CircularProgress, MenuItem } from "@mui/material";
import TextField from "./LockedTextField";

import { getContactContent, updateContactContent } from "../../api/contactContent";
import { CONTACT_ICONS } from "../../config/contactIcons";
import HistoryButton from "./HistoryButton";
import EnTextField from "./EnTextField";

let nextTempKey = 1;
function blankItem() {
  return { tempKey: `new-${nextTempKey++}`, icon: CONTACT_ICONS[0].value, label: "", value: "", href: "" };
}

export default function ContactContentEditor() {
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getContactContent()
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

    updateContactContent(payload)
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
        <TextField name="heroEyebrow" label="Etiqueta (eyebrow)" value={form.heroEyebrow} onChange={handleFieldChange} fullWidth size="small" />
        <TextField name="heroTitle" label="Título" value={form.heroTitle} onChange={handleFieldChange} fullWidth size="small" />
        <EnTextField name="heroEyebrowEn" label="Etiqueta (eyebrow)" value={form.heroEyebrowEn || ""} onChange={handleFieldChange} />
        <EnTextField name="heroTitleEn" label="Título" value={form.heroTitleEn || ""} onChange={handleFieldChange} />
        <TextField
          name="heroSubtitle"
          label="Subtítulo"
          value={form.heroSubtitle}
          onChange={handleFieldChange}
          multiline
          minRows={2}
          fullWidth
          size="small"
          className="ibtm-admin-form-field-wide"
        />
        <EnTextField
          name="heroSubtitleEn"
          label="Subtítulo"
          value={form.heroSubtitleEn || ""}
          onChange={handleFieldChange}
          multiline
          minRows={2}
          className="ibtm-admin-form-field-wide"
        />
        <TextField name="infoCardTitle" label="Título do cartão de contactos" value={form.infoCardTitle} onChange={handleFieldChange} fullWidth size="small" />
        <TextField name="formCardTitle" label="Título do cartão do formulário" value={form.formCardTitle} onChange={handleFieldChange} fullWidth size="small" />
        <EnTextField name="infoCardTitleEn" label="Título do cartão de contactos" value={form.infoCardTitleEn || ""} onChange={handleFieldChange} />
        <EnTextField name="formCardTitleEn" label="Título do cartão do formulário" value={form.formCardTitleEn || ""} onChange={handleFieldChange} />
      </div>

      <div className="ibtm-admin-cards-editor">
        <div className="ibtm-admin-cards-editor-head">
          <span>Informações de Contacto ({form.items.length})</span>
          <Button
            type="button"
            onClick={addItem}
            startIcon={<Plus size={15} />}
            sx={{ textTransform: "none", fontWeight: 700, fontSize: "13px" }}
          >
            Adicionar
          </Button>
        </div>

        {form.items.length === 0 && (
          <p className="ibtm-admin-cards-empty">Nenhum item — clica em "Adicionar" para criar um.</p>
        )}

        <div className="ibtm-contact-item-list">
          {form.items.map((item) => (
            <Fragment key={item.tempKey}>
            <div className="ibtm-contact-item-row">
              <TextField
                select
                label="Ícone"
                value={item.icon || CONTACT_ICONS[0].value}
                onChange={(e) => handleItemChange(item.tempKey, "icon", e.target.value)}
                size="small"
                sx={{ minWidth: 150 }}
              >
                {CONTACT_ICONS.map((option) => {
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

              <TextField label="Rótulo" value={item.label} onChange={(e) => handleItemChange(item.tempKey, "label", e.target.value)} size="small" sx={{ minWidth: 140 }} />
              <TextField label="Valor" value={item.value} onChange={(e) => handleItemChange(item.tempKey, "value", e.target.value)} size="small" fullWidth />
              <TextField
                label="Link (opcional)"
                value={item.href || ""}
                onChange={(e) => handleItemChange(item.tempKey, "href", e.target.value)}
                size="small"
                placeholder="tel:... ou mailto:..."
                sx={{ minWidth: 180 }}
              />

              <button type="button" className="ibtm-admin-word-remove" onClick={() => removeItem(item.tempKey)} aria-label="Remover">
                <Trash2 size={14} />
              </button>
            </div>

            <div className="ibtm-contact-item-row">
              <EnTextField label="Rótulo" value={item.labelEn || ""} onChange={(e) => handleItemChange(item.tempKey, "labelEn", e.target.value)} sx={{ minWidth: 220 }} />
              <EnTextField label="Valor" value={item.valueEn || ""} onChange={(e) => handleItemChange(item.tempKey, "valueEn", e.target.value)} />
            </div>
            </Fragment>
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

        <HistoryButton contentType="contact" onRestored={handleRestored} />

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
