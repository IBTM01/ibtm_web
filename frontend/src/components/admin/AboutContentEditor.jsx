import { useEffect, useState } from "react";
import { Save, CheckCircle2, AlertCircle } from "lucide-react";
import { Button, CircularProgress, MenuItem } from "@mui/material";
import TextField from "./LockedTextField";

import { getAboutContent, updateAboutContent } from "../../api/about";
import { ABOUT_CARD_ICONS } from "../../config/aboutCardIcons";
import FileUploadField from "./FileUploadField";
import TabbedListEditor from "./TabbedListEditor";
import HistoryButton from "./HistoryButton";
import EnTextField from "./EnTextField";

let nextTempKey = 1;
function blankParagraph() {
  return { tempKey: `new-p-${nextTempKey++}`, text: "" };
}
function blankCard() {
  return { tempKey: `new-c-${nextTempKey++}`, title: "", text: "", icon: ABOUT_CARD_ICONS[0].value, imageUrl: "" };
}

export default function AboutContentEditor({ activeTab }) {
  const [form, setForm] = useState(null);
  const [activeParagraph, setActiveParagraph] = useState(0);
  const [activeCard, setActiveCard] = useState(0);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getAboutContent()
      .then((data) => {
        setForm({
          ...data,
          paragraphs: data.paragraphs.map((p) => ({ ...p, tempKey: `existing-p-${p.id}` })),
          cards: data.cards.map((c) => ({ ...c, tempKey: `existing-c-${c.id}` })),
        });
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  const handleFieldChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  // parágrafos

  const handleParagraphChange = (tempKey, field, value) => {
    setForm((current) => ({
      ...current,
      paragraphs: current.paragraphs.map((p) => (p.tempKey === tempKey ? { ...p, [field]: value } : p)),
    }));
  };

  const addParagraph = () => {
    setForm((current) => {
      const updated = { ...current, paragraphs: [...current.paragraphs, blankParagraph()] };
      setActiveParagraph(updated.paragraphs.length - 1);
      return updated;
    });
  };

  const removeParagraph = (tempKey) => {
    setForm((current) => {
      const index = current.paragraphs.findIndex((p) => p.tempKey === tempKey);
      const updated = current.paragraphs.filter((p) => p.tempKey !== tempKey);
      setActiveParagraph((activeIndex) => {
        if (index < activeIndex) return activeIndex - 1;
        return Math.min(activeIndex, Math.max(0, updated.length - 1));
      });
      return { ...current, paragraphs: updated };
    });
  };

  // cartões

  const handleCardChange = (tempKey, field, value) => {
    setForm((current) => ({
      ...current,
      cards: current.cards.map((card) => (card.tempKey === tempKey ? { ...card, [field]: value } : card)),
    }));
  };

  const addCard = () => {
    setForm((current) => {
      const updated = { ...current, cards: [...current.cards, blankCard()] };
      setActiveCard(updated.cards.length - 1);
      return updated;
    });
  };

  const removeCard = (tempKey) => {
    setForm((current) => {
      const index = current.cards.findIndex((card) => card.tempKey === tempKey);
      const updatedCards = current.cards.filter((card) => card.tempKey !== tempKey);
      setActiveCard((activeIndex) => {
        if (index < activeIndex) return activeIndex - 1;
        return Math.min(activeIndex, Math.max(0, updatedCards.length - 1));
      });
      return { ...current, cards: updatedCards };
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setStatus("saving");

    const payload = {
      ...form,
      paragraphs: form.paragraphs.map(({ tempKey, ...p }) => p),
      cards: form.cards.map(({ tempKey, ...card }) => card),
    };

    updateAboutContent(payload)
      .then((data) => {
        setForm({
          ...data,
          paragraphs: data.paragraphs.map((p) => ({ ...p, tempKey: `existing-p-${p.id}` })),
          cards: data.cards.map((c) => ({ ...c, tempKey: `existing-c-${c.id}` })),
        });
        setStatus("saved");
        window.setTimeout(() => setStatus("ready"), 2500);
      })
      .catch(() => setStatus("error"));
  };

  const handleRestored = (data) => {
    setForm({
      ...data,
      paragraphs: data.paragraphs.map((p) => ({ ...p, tempKey: `existing-p-${p.id}` })),
      cards: data.cards.map((c) => ({ ...c, tempKey: `existing-c-${c.id}` })),
    });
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
        <p>
          Não foi possível ligar ao backend. Verifica se está a correr e se a base de dados está
          acessível.
        </p>
      </div>
    );
  }

  return (
    <form className="ibtm-admin-form" onSubmit={handleSubmit}>
      {activeTab === 0 && (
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

          <div className="ibtm-admin-form-field-wide">
            <TabbedListEditor
              label="Parágrafos"
              itemLabel="Aba"
              items={form.paragraphs}
              perRow={4}
              active={activeParagraph}
              onSelectActive={setActiveParagraph}
              onChange={handleParagraphChange}
              onRemove={removeParagraph}
              onAdd={addParagraph}
            />
          </div>
        </div>
      )}

      {activeTab === 1 && (
        <div className="ibtm-admin-form-grid">
          <TextField
            name="overviewEyebrow"
            label="Etiqueta da Visão Geral"
            value={form.overviewEyebrow}
            onChange={handleFieldChange}
            fullWidth
            size="small"
          />
          <TextField
            name="overviewTitle"
            label="Título da Visão Geral"
            value={form.overviewTitle}
            onChange={handleFieldChange}
            fullWidth
            size="small"
          />
          <EnTextField name="overviewEyebrowEn" label="Etiqueta da Visão Geral" value={form.overviewEyebrowEn || ""} onChange={handleFieldChange} />
          <EnTextField name="overviewTitleEn" label="Título da Visão Geral" value={form.overviewTitleEn || ""} onChange={handleFieldChange} />

          <div className="ibtm-admin-form-field-wide">
            <TabbedListEditor
              label="Cartões"
              itemLabel="Cartão"
              items={form.cards}
              perRow={3}
              active={activeCard}
              onSelectActive={setActiveCard}
              onChange={handleCardChange}
              onRemove={removeCard}
              onAdd={addCard}
              renderExtraFields={(card) => (
                <>
                  <div className="ibtm-admin-card-media-row">
                    <TextField
                      select
                      label="Ícone"
                      value={card.icon || ABOUT_CARD_ICONS[0].value}
                      onChange={(event) => handleCardChange(card.tempKey, "icon", event.target.value)}
                      size="small"
                      disabled={!!card.imageUrl}
                      sx={{ maxWidth: 240 }}
                      helperText={card.imageUrl ? "A usar a imagem carregada abaixo" : " "}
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
                      label="Imagem do cartão (opcional)"
                      value={card.imageUrl}
                      onChange={(url) => handleCardChange(card.tempKey, "imageUrl", url)}
                      accept="image/*"
                    />
                  </div>

                  <TextField
                    label="Título"
                    value={card.title}
                    onChange={(event) => handleCardChange(card.tempKey, "title", event.target.value)}
                    fullWidth
                    size="small"
                  />

                  <EnTextField
                    label="Título"
                    value={card.titleEn || ""}
                    onChange={(event) => handleCardChange(card.tempKey, "titleEn", event.target.value)}
                  />
                </>
              )}
            />
          </div>
        </div>
      )}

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

        <HistoryButton contentType="about" onRestored={handleRestored} />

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
