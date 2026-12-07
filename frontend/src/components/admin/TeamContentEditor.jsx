import { useEffect, useState } from "react";
import { Save, CheckCircle2, AlertCircle } from "lucide-react";
import { Button, CircularProgress, MenuItem } from "@mui/material";
import TextField from "./LockedTextField";

import { getTeamContent, updateTeamContent } from "../../api/team";
import { ABOUT_CARD_ICONS } from "../../config/aboutCardIcons";
import FileUploadField from "./FileUploadField";
import TabbedListEditor from "./TabbedListEditor";
import HistoryButton from "./HistoryButton";
import EnTextField from "./EnTextField";

let nextTempKey = 1;
function blankMember() {
  return { tempKey: `new-${nextTempKey++}`, title: "", text: "", icon: ABOUT_CARD_ICONS[0].value, imageUrl: "" };
}

export default function TeamContentEditor() {
  const [form, setForm] = useState(null);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getTeamContent()
      .then((data) => {
        setForm({ ...data, members: data.members.map((m) => ({ ...m, tempKey: `existing-${m.id}` })) });
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  const handleFieldChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleMemberChange = (tempKey, field, value) => {
    setForm((current) => ({
      ...current,
      members: current.members.map((m) => (m.tempKey === tempKey ? { ...m, [field]: value } : m)),
    }));
  };

  const addMember = () => {
    setForm((current) => {
      const updated = { ...current, members: [...current.members, blankMember()] };
      setActive(updated.members.length - 1);
      return updated;
    });
  };

  const removeMember = (tempKey) => {
    setForm((current) => {
      const index = current.members.findIndex((m) => m.tempKey === tempKey);
      const updated = current.members.filter((m) => m.tempKey !== tempKey);
      setActive((activeIndex) => {
        if (index < activeIndex) return activeIndex - 1;
        return Math.min(activeIndex, Math.max(0, updated.length - 1));
      });
      return { ...current, members: updated };
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setStatus("saving");

    const payload = { ...form, members: form.members.map(({ tempKey, ...m }) => m) };

    updateTeamContent(payload)
      .then((data) => {
        setForm({ ...data, members: data.members.map((m) => ({ ...m, tempKey: `existing-${m.id}` })) });
        setStatus("saved");
        window.setTimeout(() => setStatus("ready"), 2500);
      })
      .catch(() => setStatus("error"));
  };

  const handleRestored = (data) => {
    setForm({ ...data, members: data.members.map((m) => ({ ...m, tempKey: `existing-${m.id}` })) });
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
        <TextField
          name="intro"
          label="Texto de introdução"
          value={form.intro}
          onChange={handleFieldChange}
          multiline
          minRows={3}
          fullWidth
          size="small"
          className="ibtm-admin-form-field-wide"
        />
        <EnTextField
          name="introEn"
          label="Texto de introdução"
          value={form.introEn || ""}
          onChange={handleFieldChange}
          multiline
          minRows={3}
          className="ibtm-admin-form-field-wide"
        />

        <div className="ibtm-admin-form-field-wide">
          <TabbedListEditor
            label="Membros"
            itemLabel="Membro"
            items={form.members}
            perRow={3}
            active={active}
            onSelectActive={setActive}
            onChange={handleMemberChange}
            onRemove={removeMember}
            onAdd={addMember}
            renderExtraFields={(member) => (
              <>
                <div className="ibtm-admin-card-media-row">
                  <TextField
                    select
                    label="Ícone"
                    value={member.icon || ABOUT_CARD_ICONS[0].value}
                    onChange={(event) => handleMemberChange(member.tempKey, "icon", event.target.value)}
                    size="small"
                    disabled={!!member.imageUrl}
                    sx={{ maxWidth: 240 }}
                    helperText={member.imageUrl ? "A usar a foto carregada abaixo" : " "}
                  >
                    {ABOUT_CARD_ICONS.map((option) => {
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

                  <span className="ibtm-admin-or">ou</span>

                  <FileUploadField
                    label="Foto (opcional)"
                    value={member.imageUrl}
                    onChange={(url) => handleMemberChange(member.tempKey, "imageUrl", url)}
                    accept="image/*"
                  />
                </div>

                <TextField
                  label="Título/Função"
                  value={member.title}
                  onChange={(event) => handleMemberChange(member.tempKey, "title", event.target.value)}
                  fullWidth
                  size="small"
                />

                <EnTextField
                  label="Título/Função"
                  value={member.titleEn || ""}
                  onChange={(event) => handleMemberChange(member.tempKey, "titleEn", event.target.value)}
                />
              </>
            )}
          />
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

        <HistoryButton contentType="team" onRestored={handleRestored} />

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
