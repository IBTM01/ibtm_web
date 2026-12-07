import { useEffect, useState } from "react";
import { Save, CheckCircle2, AlertCircle, Plus, Trash2 } from "lucide-react";
import { Button, CircularProgress } from "@mui/material";
import TextField from "./LockedTextField";

import { getValuesContent, updateValuesContent } from "../../api/values";
import HistoryButton from "./HistoryButton";
import EnTextField from "./EnTextField";

let nextTempKey = 1;
function blankWord() {
  return { tempKey: `new-${nextTempKey++}`, word: "" };
}

export default function ValuesContentEditor({ activeTab }) {
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getValuesContent()
      .then((data) => {
        setForm({ ...data, words: data.words.map((w) => ({ ...w, tempKey: `existing-${w.id}` })) });
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  const handleFieldChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleWordChange = (tempKey, value, field = "word") => {
    setForm((current) => ({
      ...current,
      words: current.words.map((w) => (w.tempKey === tempKey ? { ...w, [field]: value } : w)),
    }));
  };

  const addWord = () => {
    setForm((current) => ({ ...current, words: [...current.words, blankWord()] }));
  };

  const removeWord = (tempKey) => {
    setForm((current) => ({ ...current, words: current.words.filter((w) => w.tempKey !== tempKey) }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setStatus("saving");

    const payload = { ...form, words: form.words.map(({ tempKey, ...w }) => w) };

    updateValuesContent(payload)
      .then((data) => {
        setForm({ ...data, words: data.words.map((w) => ({ ...w, tempKey: `existing-${w.id}` })) });
        setStatus("saved");
        window.setTimeout(() => setStatus("ready"), 2500);
      })
      .catch(() => setStatus("error"));
  };

  const handleRestored = (data) => {
    setForm({ ...data, words: data.words.map((w) => ({ ...w, tempKey: `existing-${w.id}` })) });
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
      {activeTab === 0 && (
        <div className="ibtm-admin-form-grid">
          <TextField
            name="visionText"
            label="Visão"
            value={form.visionText}
            onChange={handleFieldChange}
            multiline
            minRows={3}
            fullWidth
            size="small"
            className="ibtm-admin-form-field-wide"
          />
          <EnTextField
            name="visionTextEn"
            label="Visão"
            value={form.visionTextEn || ""}
            onChange={handleFieldChange}
            multiline
            minRows={3}
            className="ibtm-admin-form-field-wide"
          />
          <TextField
            name="missionText"
            label="Missão"
            value={form.missionText}
            onChange={handleFieldChange}
            multiline
            minRows={3}
            fullWidth
            size="small"
            className="ibtm-admin-form-field-wide"
          />
          <EnTextField
            name="missionTextEn"
            label="Missão"
            value={form.missionTextEn || ""}
            onChange={handleFieldChange}
            multiline
            minRows={3}
            className="ibtm-admin-form-field-wide"
          />
        </div>
      )}

      {activeTab === 1 && (
        <div className="ibtm-admin-cards-editor">
          <div className="ibtm-admin-cards-editor-head">
            <span>Palavras ({form.words.length})</span>
            <Button
              type="button"
              onClick={addWord}
              startIcon={<Plus size={15} />}
              sx={{ textTransform: "none", fontWeight: 700, fontSize: "13px" }}
            >
              Adicionar palavra
            </Button>
          </div>

          {form.words.length === 0 && (
            <p className="ibtm-admin-cards-empty">Nenhuma palavra — clica em "Adicionar palavra" para criar uma.</p>
          )}

          <div className="ibtm-admin-word-list">
            {form.words.map((word) => (
              <div className="ibtm-admin-word-row" key={word.tempKey}>
                <TextField
                  value={word.word}
                  onChange={(event) => handleWordChange(word.tempKey, event.target.value)}
                  size="small"
                  fullWidth
                />
                <EnTextField
                  label="Palavra"
                  value={word.wordEn || ""}
                  onChange={(event) => handleWordChange(word.tempKey, event.target.value, "wordEn")}
                />
                <button type="button" className="ibtm-admin-word-remove" onClick={() => removeWord(word.tempKey)} aria-label="Remover">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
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

        <HistoryButton contentType="values" onRestored={handleRestored} />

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
