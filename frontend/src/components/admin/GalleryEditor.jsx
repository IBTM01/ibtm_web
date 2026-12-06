import { useEffect, useState } from "react";
import { Save, Trash2, Plus, AlertCircle, CheckCircle2 } from "lucide-react";
import { TextField, Button, CircularProgress } from "@mui/material";

import { getGalleryItems, createGalleryItem, updateGalleryItem, deleteGalleryItem } from "../../api/gallery";
import FileUploadField from "./FileUploadField";
import EnTextField from "./EnTextField";
import { isExternalEmbed } from "../../utils/video";

let nextTempKey = 1;

function blankItem(type) {
  return { tempKey: `new-${nextTempKey++}`, id: null, type, title: "", description: "", titleEn: "", descriptionEn: "", mediaUrl: "", position: 0 };
}

function GalleryItemCard({ item, isVideo, onChange, onSave, onDelete }) {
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
      {isVideo && isExternalEmbed(item.mediaUrl) ? (
        <div className="ibtm-admin-upload">
          <div className="ibtm-admin-upload-empty">Vídeo ligado por link (YouTube/Vimeo)</div>
        </div>
      ) : (
        <FileUploadField
          value={item.mediaUrl}
          onChange={(url) => onChange(item.tempKey, "mediaUrl", url)}
          accept={isVideo ? "video/*" : "image/*"}
        />
      )}

      {isVideo && (
        <TextField
          label="…ou cola um link de vídeo (YouTube, Vimeo ou .mp4)"
          value={item.mediaUrl && item.mediaUrl.startsWith("http") ? item.mediaUrl : ""}
          onChange={(event) => onChange(item.tempKey, "mediaUrl", event.target.value.trim())}
          placeholder="https://www.youtube.com/watch?v=…"
          helperText="Recomendado: os vídeos carregados ficam no disco do servidor gratuito e podem desaparecer num reinício."
          fullWidth
          size="small"
        />
      )}

      <TextField
        label="Título"
        value={item.title}
        onChange={(event) => onChange(item.tempKey, "title", event.target.value)}
        fullWidth
        size="small"
      />
      <EnTextField
        label="Título"
        value={item.titleEn || ""}
        onChange={(event) => onChange(item.tempKey, "titleEn", event.target.value)}
      />
      <TextField
        label="Descrição"
        value={item.description}
        onChange={(event) => onChange(item.tempKey, "description", event.target.value)}
        multiline
        minRows={2}
        fullWidth
        size="small"
      />
      <EnTextField
        label="Descrição"
        value={item.descriptionEn || ""}
        onChange={(event) => onChange(item.tempKey, "descriptionEn", event.target.value)}
        multiline
        minRows={2}
      />

      <div className="ibtm-gallery-item-actions">
        <Button
          type="button"
          onClick={handleSave}
          variant="contained"
          size="small"
          disabled={saveState === "saving" || !item.mediaUrl || !item.title}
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
        {!item.mediaUrl && <span className="ibtm-gallery-item-hint">Carrega um ficheiro para poderes guardar</span>}
      </div>
    </div>
  );
}

export default function GalleryEditor({ activeTab }) {
  const [items, setItems] = useState(null);
  const [status, setStatus] = useState("loading");

  const type = activeTab === 0 ? "PHOTO" : "VIDEO";

  useEffect(() => {
    getGalleryItems()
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
        <p>A carregar a galeria…</p>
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

  const visibleItems = items.filter((item) => item.type === type);

  const handleChange = (tempKey, field, value) => {
    setItems((current) => current.map((item) => (item.tempKey === tempKey ? { ...item, [field]: value } : item)));
  };

  const handleAdd = () => {
    setItems((current) => [...current, blankItem(type)]);
  };

  const handleSave = (item) => {
    const payload = { title: item.title, description: item.description, titleEn: item.titleEn, descriptionEn: item.descriptionEn, mediaUrl: item.mediaUrl, type: item.type, position: item.position };

    const request = item.id ? updateGalleryItem(item.id, payload) : createGalleryItem(payload);

    return request.then((saved) => {
      setItems((current) => current.map((current_item) => (current_item.tempKey === item.tempKey ? { ...saved, tempKey: `existing-${saved.id}` } : current_item)));
    });
  };

  const handleDelete = (item) => {
    if (!item.id) {
      setItems((current) => current.filter((i) => i.tempKey !== item.tempKey));
      return;
    }
    deleteGalleryItem(item.id).then(() => {
      setItems((current) => current.filter((i) => i.tempKey !== item.tempKey));
    });
  };

  return (
    <div className="ibtm-gallery-editor">
      <div className="ibtm-admin-cards-editor-head">
        <span>{type === "PHOTO" ? "Fotos" : "Vídeos"} ({visibleItems.length})</span>
        <Button
          type="button"
          onClick={handleAdd}
          startIcon={<Plus size={15} />}
          sx={{ textTransform: "none", fontWeight: 700, fontSize: "13px" }}
        >
          Adicionar {type === "PHOTO" ? "foto" : "vídeo"}
        </Button>
      </div>

      {visibleItems.length === 0 && (
        <p className="ibtm-admin-cards-empty">
          Nenhum {type === "PHOTO" ? "foto" : "vídeo"} ainda — clica em "Adicionar" para carregar o primeiro.
        </p>
      )}

      <div className="ibtm-gallery-editor-grid">
        {visibleItems.map((item) => (
          <GalleryItemCard
            key={item.tempKey}
            item={item}
            isVideo={type === "VIDEO"}
            onChange={handleChange}
            onSave={handleSave}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}
