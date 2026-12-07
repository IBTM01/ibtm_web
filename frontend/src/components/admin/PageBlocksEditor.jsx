import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Save,
  Trash2,
  Pencil,
  X,
  CheckCircle2,
  AlertCircle,
  GripVertical,
  AlignCenter,
  PanelLeft,
  PanelRight,
  LayoutGrid,
} from "lucide-react";
import { Button, CircularProgress, MenuItem, Switch, FormControlLabel } from "@mui/material";
import TextField from "./LockedTextField";

import { getPageBlocks, createPageBlock, updatePageBlock, deletePageBlock, reorderPageBlocks } from "../../api/pageBlocks";
import { ABOUT_CARD_ICONS } from "../../config/aboutCardIcons";
import FileUploadField from "./FileUploadField";
import TabbedListEditor from "./TabbedListEditor";
import EnTextField from "./EnTextField";
import ColorPickerField from "./ColorPickerField";

const LAYOUT_OPTIONS = [
  { value: "SIMPLE", label: "Simples (texto centrado)", Icon: AlignCenter },
  { value: "SPLIT_LEFT", label: "Lado a lado — media à esquerda", Icon: PanelLeft },
  { value: "SPLIT_RIGHT", label: "Lado a lado — media à direita", Icon: PanelRight },
  { value: "CARDS", label: "Texto + cartões", Icon: LayoutGrid },
];

let nextTempKey = 1;
function blankCard() {
  return { tempKey: `new-${nextTempKey++}`, title: "", text: "", icon: ABOUT_CARD_ICONS[0].value, imageUrl: "" };
}

function blankBlock() {
  return {
    id: null,
    layout: "SIMPLE",
    background: "#f5f7fbff",
    lightText: false,
    eyebrow: "",
    title: "",
    text: "",
    mediaType: "NONE",
    mediaUrl: "",
    cards: [],
  };
}

function BlockForm({ block, onChange, onCancel, onSave, saving }) {
  const [activeCard, setActiveCard] = useState(0);

  const set = (field, value) => onChange({ ...block, [field]: value });

  const needsMedia = block.layout === "SPLIT_LEFT" || block.layout === "SPLIT_RIGHT";
  const needsCards = block.layout === "CARDS";

  const handleCardChange = (tempKey, field, value) => {
    onChange({ ...block, cards: block.cards.map((card) => (card.tempKey === tempKey ? { ...card, [field]: value } : card)) });
  };

  const addCard = () => {
    const updated = { ...block, cards: [...block.cards, blankCard()] };
    onChange(updated);
    setActiveCard(updated.cards.length - 1);
  };

  const removeCard = (tempKey) => {
    const index = block.cards.findIndex((card) => card.tempKey === tempKey);
    const updatedCards = block.cards.filter((card) => card.tempKey !== tempKey);
    onChange({ ...block, cards: updatedCards });
    setActiveCard((current) => (index < current ? current - 1 : Math.min(current, Math.max(0, updatedCards.length - 1))));
  };

  return (
    <div className="ibtm-block-form">
      <div className="ibtm-block-form-field">
        <span className="ibtm-block-form-label">Disposição</span>
        <div className="ibtm-block-layout-options">
          {LAYOUT_OPTIONS.map((option) => {
            const OptionIcon = option.Icon;
            return (
              <button
                type="button"
                key={option.value}
                className={`ibtm-block-layout-option ${block.layout === option.value ? "ibtm-is-active" : ""}`}
                onClick={() => set("layout", option.value)}
              >
                <OptionIcon size={18} />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="ibtm-block-form-field">
        <ColorPickerField label="Fundo" value={block.background} onChange={(value) => set("background", value)} />

        <FormControlLabel
          control={<Switch checked={block.lightText} onChange={(e) => set("lightText", e.target.checked)} />}
          label="Texto claro (para fundos escuros)"
        />
      </div>

      <div className="ibtm-admin-form-grid">
        <TextField label="Etiqueta (eyebrow)" value={block.eyebrow} onChange={(e) => set("eyebrow", e.target.value)} fullWidth size="small" />
        <TextField label="Título" value={block.title} onChange={(e) => set("title", e.target.value)} fullWidth size="small" />
        <EnTextField label="Etiqueta (eyebrow)" value={block.eyebrowEn || ""} onChange={(e) => set("eyebrowEn", e.target.value)} />
        <EnTextField label="Título" value={block.titleEn || ""} onChange={(e) => set("titleEn", e.target.value)} />
        <TextField
          label="Texto"
          value={block.text}
          onChange={(e) => set("text", e.target.value)}
          multiline
          minRows={3}
          fullWidth
          size="small"
          className="ibtm-admin-form-field-wide"
        />
        <EnTextField
          label="Texto"
          value={block.textEn || ""}
          onChange={(e) => set("textEn", e.target.value)}
          multiline
          minRows={3}
          className="ibtm-admin-form-field-wide"
        />
      </div>

      {needsMedia && (
        <div className="ibtm-block-form-field">
          <span className="ibtm-block-form-label">Imagem ou vídeo</span>
          <div className="ibtm-block-media-row">
            <TextField
              select
              label="Tipo"
              value={block.mediaType === "NONE" ? "IMAGE" : block.mediaType}
              onChange={(e) => set("mediaType", e.target.value)}
              size="small"
              sx={{ minWidth: 140 }}
            >
              <MenuItem value="IMAGE">Imagem</MenuItem>
              <MenuItem value="VIDEO">Vídeo</MenuItem>
            </TextField>

            <FileUploadField
              value={block.mediaUrl}
              onChange={(url) => set("mediaUrl", url)}
              accept={block.mediaType === "VIDEO" ? "video/*" : "image/*"}
            />
          </div>
        </div>
      )}

      {needsCards && (
        <div className="ibtm-admin-form-field-wide">
          <TabbedListEditor
            label="Cartões"
            itemLabel="Cartão"
            items={block.cards}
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
                    onChange={(e) => handleCardChange(card.tempKey, "icon", e.target.value)}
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

                  <FileUploadField value={card.imageUrl} onChange={(url) => handleCardChange(card.tempKey, "imageUrl", url)} accept="image/*" />
                </div>

                <TextField label="Título" value={card.title} onChange={(e) => handleCardChange(card.tempKey, "title", e.target.value)} fullWidth size="small" />
                <EnTextField label="Título" value={card.titleEn || ""} onChange={(e) => handleCardChange(card.tempKey, "titleEn", e.target.value)} />
              </>
            )}
          />
        </div>
      )}

      <div className="ibtm-admin-form-actions">
        <Button
          type="button"
          onClick={onSave}
          variant="contained"
          disabled={saving || !block.title}
          startIcon={saving ? <CircularProgress size={15} color="inherit" /> : <Save size={16} />}
          sx={{ textTransform: "none", fontWeight: 700, borderRadius: "10px", backgroundColor: "#18181b", "&:hover": { backgroundColor: "#000" } }}
        >
          {saving ? "A guardar…" : "Guardar secção"}
        </Button>

        <Button type="button" onClick={onCancel} sx={{ textTransform: "none", fontWeight: 700 }}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}

export default function PageBlocksEditor() {
  const [blocks, setBlocks] = useState(null);
  const [status, setStatus] = useState("loading");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const dragIndex = useRef(null);

  useEffect(() => {
    getPageBlocks()
      .then((data) => {
        setBlocks(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  if (status === "loading") {
    return (
      <div className="ibtm-admin-empty">
        <CircularProgress size={26} />
        <p>A carregar as secções actuais…</p>
      </div>
    );
  }

  if (status === "error" && !blocks) {
    return (
      <div className="ibtm-admin-empty">
        <span className="ibtm-admin-empty-icon">
          <AlertCircle size={26} />
        </span>
        <p>Não foi possível ligar ao backend. Verifica se está a correr e acessível.</p>
      </div>
    );
  }

  const startCreate = () => setEditing(blankBlock());

  const startEdit = (block) => setEditing({ ...block, cards: block.cards.map((card) => ({ ...card, tempKey: `existing-${card.id}` })) });

  const handleSave = () => {
    setSaving(true);
    const payload = { ...editing, cards: editing.cards.map(({ tempKey, ...card }) => card) };
    const request = editing.id ? updatePageBlock(editing.id, payload) : createPageBlock(payload);

    request
      .then((saved) => {
        setBlocks((current) => {
          if (editing.id) return current.map((block) => (block.id === saved.id ? saved : block));
          return [...current, saved];
        });
        setEditing(null);
      })
      .catch(() => {
      })
      .finally(() => setSaving(false));
  };

  const handleDelete = (id) => {
    deletePageBlock(id).then(() => {
      setBlocks((current) => current.filter((block) => block.id !== id));
    });
  };

  const handleDragStart = (index) => {
    dragIndex.current = index;
  };

  const handleDragOver = (event, index) => {
    event.preventDefault();
    if (dragIndex.current === null || dragIndex.current === index) return;

    setBlocks((current) => {
      const updated = [...current];
      const [moved] = updated.splice(dragIndex.current, 1);
      updated.splice(index, 0, moved);
      dragIndex.current = index;
      return updated;
    });
  };

  const handleDragEnd = () => {
    dragIndex.current = null;
    reorderPageBlocks(blocks.map((block) => block.id));
  };

  return (
    <div className="ibtm-page-blocks">
      <div className="ibtm-admin-cards-editor-head">
        <span>Secções personalizadas ({blocks.length})</span>
        {!editing && (
          <Button type="button" onClick={startCreate} startIcon={<Plus size={15} />} sx={{ textTransform: "none", fontWeight: 700, fontSize: "13px" }}>
            Criar nova secção
          </Button>
        )}
      </div>

      {editing && (
        <div className="ibtm-block-form-wrapper">
          <div className="ibtm-block-form-wrapper-head">
            <strong>{editing.id ? "Editar secção" : "Nova secção"}</strong>
            <button type="button" className="ibtm-block-form-close" onClick={() => setEditing(null)} aria-label="Fechar">
              <X size={16} />
            </button>
          </div>
          <BlockForm block={editing} onChange={setEditing} onCancel={() => setEditing(null)} onSave={handleSave} saving={saving} />
        </div>
      )}

      {!editing && blocks.length === 0 && (
        <p className="ibtm-admin-cards-empty">Nenhuma secção personalizada ainda — clica em "Criar nova secção" para começar.</p>
      )}

      {!editing && blocks.length > 0 && (
        <div className="ibtm-block-list">
          {blocks.map((block, index) => {
            const layoutOption = LAYOUT_OPTIONS.find((option) => option.value === block.layout);
            const LayoutIcon = layoutOption?.Icon || AlignCenter;
            return (
              <div
                key={block.id}
                className="ibtm-block-list-item"
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(event) => handleDragOver(event, index)}
                onDragEnd={handleDragEnd}
              >
                <span className="ibtm-block-drag-handle">
                  <GripVertical size={16} />
                </span>

                <span className="ibtm-block-list-icon">
                  <LayoutIcon size={16} />
                </span>

                <div className="ibtm-block-list-info">
                  <strong>{block.title || "(sem título)"}</strong>
                  <small>{layoutOption?.label}</small>
                </div>

                <span className="ibtm-block-list-swatch" style={{ background: block.background }} />

                <button type="button" className="ibtm-message-action" onClick={() => startEdit(block)}>
                  <Pencil size={13} /> Editar
                </button>
                <button type="button" className="ibtm-message-action ibtm-message-action-danger" onClick={() => handleDelete(block.id)}>
                  <Trash2 size={13} /> Remover
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
