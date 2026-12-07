import { useEffect, useRef, useState } from "react";
import { Save, Trash2, Plus, AlertCircle, CheckCircle2, Upload, X, Loader2, Pencil } from "lucide-react";
import { Button, CircularProgress } from "@mui/material";
import TextField from "./LockedTextField";

import { getFiles, createFile, updateFile, deleteFile, uploadDocument, validateDocument, formatFileSize } from "../../api/files";
import { resolveFileIcon } from "../../config/fileIcons";
import EnTextField from "./EnTextField";
import { useFieldLock } from "./fieldLock";
import "../files/files.css";

let nextTempKey = 1;

function blankItem() {
  return {
    tempKey: `new-${nextTempKey++}`,
    id: null,
    title: "",
    description: "",
    titleEn: "",
    descriptionEn: "",
    storedName: "",
    originalName: "",
    fileSize: null,
    position: 0,
  };
}

function DocumentPicker({ item, onChange }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const { locked, startEditing } = useFieldLock(item.storedName);

  const handleSelected = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const problem = validateDocument(file);
    if (problem) {
      setError(problem);
      return;
    }

    setUploading(true);
    setError("");
    uploadDocument(file)
      .then((data) => onChange(item.tempKey, { storedName: data.storedName, originalName: data.originalName, fileSize: data.fileSize }))
      .catch((err) => setError(err?.response?.data?.error || "Não foi possível enviar o ficheiro."))
      .finally(() => setUploading(false));
  };

  const { Icon, color } = resolveFileIcon(item.originalName);

  return (
    <div className="ibtm-admin-upload">
      <div className="ibtm-admin-upload-row">
        {item.storedName ? (
          <div className="ibtm-file-chip">
            <span className="ibtm-file-chip-icon">
              <Icon size={20} color={color} />
            </span>
            <span className="ibtm-file-chip-info">
              <strong title={item.originalName}>{item.originalName}</strong>
              {item.fileSize != null && <small>{formatFileSize(item.fileSize)}</small>}
            </span>
            {!locked && (
              <button
                type="button"
                className="ibtm-admin-upload-remove"
                style={{ position: "static" }}
                onClick={() => onChange(item.tempKey, { storedName: "", originalName: "", fileSize: null })}
                aria-label="Remover ficheiro"
              >
                <X size={13} />
              </button>
            )}
          </div>
        ) : (
          <div className="ibtm-admin-upload-empty">Sem ficheiro</div>
        )}

        {locked ? (
          <button type="button" className="ibtm-admin-upload-btn" onClick={startEditing}>
            <Pencil size={14} />
            Editar
          </button>
        ) : (
          <button type="button" className="ibtm-admin-upload-btn" onClick={() => inputRef.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 size={14} className="ibtm-spin" /> : <Upload size={14} />}
            {uploading ? "A enviar…" : item.storedName ? "Substituir" : "Carregar"}
          </button>
        )}

        <input ref={inputRef} type="file" hidden onChange={handleSelected} />
      </div>

      {error && <p className="ibtm-admin-upload-error">{error}</p>}
    </div>
  );
}

function FileItemCard({ item, onChange, onSave, onDelete }) {
  const [saveState, setSaveState] = useState("idle");

  const handleSave = () => {
    setSaveState("saving");
    onSave(item)
      .then(() => {
        setSaveState("saved");
        window.setTimeout(() => setSaveState("idle"), 2000);
      })
      .catch(() => setSaveState("error"));
  };

  return (
    <div className="ibtm-gallery-item-card">
      <DocumentPicker item={item} onChange={(key, patch) => onChange(key, patch)} />

      <TextField
        label="Título"
        value={item.title}
        onChange={(event) => onChange(item.tempKey, { title: event.target.value })}
        fullWidth
        size="small"
      />
      <EnTextField
        label="Título"
        value={item.titleEn || ""}
        onChange={(event) => onChange(item.tempKey, { titleEn: event.target.value })}
      />
      <TextField
        label="Descrição"
        value={item.description || ""}
        onChange={(event) => onChange(item.tempKey, { description: event.target.value })}
        multiline
        minRows={2}
        fullWidth
        size="small"
      />
      <EnTextField
        label="Descrição"
        value={item.descriptionEn || ""}
        onChange={(event) => onChange(item.tempKey, { descriptionEn: event.target.value })}
        multiline
        minRows={2}
      />

      <div className="ibtm-gallery-item-actions">
        <Button
          type="button"
          onClick={handleSave}
          variant="contained"
          size="small"
          disabled={saveState === "saving" || !item.storedName || !item.title.trim()}
          startIcon={saveState === "saving" ? <CircularProgress size={13} color="inherit" /> : <Save size={14} />}
          sx={{ textTransform: "none", fontWeight: 700, backgroundColor: "#18181b", "&:hover": { backgroundColor: "#000" } }}
        >
          Guardar
        </Button>

        <button type="button" className="ibtm-admin-card-panel-remove" onClick={() => onDelete(item)}>
          <Trash2 size={14} />
          Remover
        </button>

        {saveState === "saved" && (
          <span className="ibtm-admin-form-success">
            <CheckCircle2 size={14} /> Guardado
          </span>
        )}
        {saveState === "error" && (
          <span className="ibtm-admin-form-error">
            <AlertCircle size={14} /> Erro ao guardar
          </span>
        )}
      </div>
    </div>
  );
}

export default function FilesEditor() {
  const [items, setItems] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getFiles()
      .then((data) => {
        setItems(data.map((item) => ({ ...item, tempKey: `existing-${item.id}` })));
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  if (status === "loading") {
    return (
      <div className="ibtm-admin-empty">
        <CircularProgress size={26} />
        <p>A carregar os ficheiros…</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="ibtm-admin-empty">
        <span className="ibtm-admin-empty-icon">
          <AlertCircle size={26} />
        </span>
        <p>Não foi possível ligar ao backend. Verifica se está a correr e acessível.</p>
      </div>
    );
  }

  const handleChange = (tempKey, patch) => {
    setItems((current) => current.map((item) => (item.tempKey === tempKey ? { ...item, ...patch } : item)));
  };

  const handleAdd = () => {
    setItems((current) => [blankItem(), ...current]);
  };

  const handleSave = (item) => {
    const payload = {
      title: item.title,
      description: item.description,
      titleEn: item.titleEn,
      descriptionEn: item.descriptionEn,
      storedName: item.storedName,
      originalName: item.originalName,
      position: item.position,
    };

    const request = item.id ? updateFile(item.id, payload) : createFile(payload);

    return request.then((saved) => {
      setItems((current) => current.map((entry) => (entry.tempKey === item.tempKey ? { ...saved, tempKey: `existing-${saved.id}` } : entry)));
    });
  };

  const handleDelete = (item) => {
    if (!item.id) {
      setItems((current) => current.filter((entry) => entry.tempKey !== item.tempKey));
      return;
    }
    deleteFile(item.id).then(() => {
      setItems((current) => current.filter((entry) => entry.tempKey !== item.tempKey));
    });
  };

  return (
    <div className="ibtm-gallery-editor">
      <div className="ibtm-admin-cards-editor-head">
        <span>Ficheiros ({items.length})</span>
        <Button
          type="button"
          onClick={handleAdd}
          startIcon={<Plus size={15} />}
          sx={{ textTransform: "none", fontWeight: 700, fontSize: "13px" }}
        >
          Adicionar ficheiro
        </Button>
      </div>

      {items.length === 0 && <p className="ibtm-admin-cards-empty">Não existem ficheiros</p>}

      <div className="ibtm-gallery-editor-grid">
        {items.map((item) => (
          <FileItemCard key={item.tempKey} item={item} onChange={handleChange} onSave={handleSave} onDelete={handleDelete} />
        ))}
      </div>
    </div>
  );
}
