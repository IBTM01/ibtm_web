import { TextField, Button } from "@mui/material";
import { Plus, Trash2 } from "lucide-react";

// Divide uma lista em filas — usado tanto pelas abas dos parágrafos
// (4 por fila) como pelas abas dos cartões/membros da equipa (3 por
// fila). Sempre que a lista crescer além do tamanho da fila, começa
// uma fila nova por baixo, sozinho.
export function chunk(list, size) {
  const rows = [];
  for (let i = 0; i < list.length; i += size) {
    rows.push(list.slice(i, i + size));
  }
  return rows;
}

// Uma lista de abas genérica — usada para "Aba 1, Aba 2..."
// (parágrafos do Sobre Nós), "Cartão 1, Cartão 2..." (cartões do
// Sobre Nós) e "Membro 1, Membro 2..." (Nossa Equipa). Cada item só
// precisa do campo de texto principal; "renderExtraFields" acrescenta
// o que for preciso a mais (ícone, imagem, título...).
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
            <div className="ibtm-admin-card-panel">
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
