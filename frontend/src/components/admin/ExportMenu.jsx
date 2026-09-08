import { useState } from "react";
import { Download, FileSpreadsheet, FileText, FileType, Table } from "lucide-react";
import { Menu, MenuItem, ListItemIcon, ListItemText, CircularProgress } from "@mui/material";

const FORMATS = [
  { value: "excel", label: "Excel (.xlsx)", Icon: FileSpreadsheet },
  { value: "word", label: "Word (.docx)", Icon: FileText },
  { value: "csv", label: "CSV", Icon: Table },
  { value: "pdf", label: "PDF", Icon: FileType },
];

// Botão "Exportar" com um menu de 4 formatos — usado tanto nas
// Mensagens de Contacto como nos Pedidos de Suporte. "onExport"
// recebe o formato escolhido e trata do pedido/download.
export default function ExportMenu({ onExport }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const handlePick = (format) => {
    setAnchorEl(null);
    setDownloading(true);
    Promise.resolve(onExport(format)).finally(() => setDownloading(false));
  };

  return (
    <>
      <button
        type="button"
        className="ibtm-export-btn"
        onClick={(event) => setAnchorEl(event.currentTarget)}
        disabled={downloading}
      >
        {downloading ? <CircularProgress size={14} /> : <Download size={14} />}
        {downloading ? "A exportar…" : "Exportar"}
      </button>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        {FORMATS.map((format) => (
          <MenuItem key={format.value} onClick={() => handlePick(format.value)}>
            <ListItemIcon>
              <format.Icon size={16} />
            </ListItemIcon>
            <ListItemText>{format.label}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
