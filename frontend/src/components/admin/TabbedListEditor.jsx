import { Button } from "@mui/material";
import TextField from "./LockedTextField";
import { Plus, Trash2 } from "lucide-react";

import EnTextField from "./EnTextField";

export function chunk(list, size) {
  const rows = [];
  for (let i = 0; i < list.length; i += size) {
    rows.push(list.slice(i, i + size));
  }
  return rows;
}

export default function TabbedListEditor({ label, itemLabel, items, perRow, active, onSelectActive, onChange, onRemove, onAdd, renderExtraFields }) {
  return (
    <div className="ibtm-admin-cards-editor">
      <div className="ibtm-admin-cards-editor-head">
        <span>{label} ({items.length})</span>
        <Button
          type="button"
          onClick={onAdd}
          startIcon={<Plus size={15} />}
          sx={{ textTransform: "none", fontWeight: 700, fontSize: "13px" }}
        >
          Adicionar
        </Button>
      </div>

      {items.length === 0 && (
        <p className="ibtm-admin-cards-empty">Nenhum item — clica em "Adicionar" para criar um.</p>
      )}

      {items.length > 0 && (
        <>
          {chunk(items, perRow).map((row, rowIndex) => (
            <div className="ibtm-admin-card-tabs-row" key={rowIndex}>
              {row.map((item, columnIndex) => {
                const itemIndex = rowIndex * perRow + columnIndex;
                return (
                  <button
                    type="button"
                    key={item.tempKey}
                    className={`ibtm-admin-card-tab ${active === itemIndex ? "ibtm-is-active" : ""}`}
                    onClick={() => onSelectActive(itemIndex)}
                  >
                    {itemLabel} {itemIndex + 1}
                  </button>
                );
              })}
            </div>
          ))}

          {items[active] && (
            <div className="ibtm-admin-card-panel" key={items[active].tempKey}>
              {renderExtraFields && renderExtraFields(items[active], active)}

              <TextField
                label="Texto"
                value={items[active].text}
                onChange={(event) => onChange(items[active].tempKey, "text", event.target.value)}
                multiline
                minRows={3}
                fullWidth
                size="small"
              />

              <EnTextField
                label="Texto"
                value={items[active].textEn || ""}
                onChange={(event) => onChange(items[active].tempKey, "textEn", event.target.value)}
                multiline
                minRows={3}
              />

              <button type="button" className="ibtm-admin-card-panel-remove" onClick={() => onRemove(items[active].tempKey)}>
                <Trash2 size={14} />
                Remover
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
