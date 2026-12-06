import { TextField, InputAdornment } from "@mui/material";

/**
 * Campo para a versão em inglês de um texto. Fica logo a seguir ao campo em português.
 * Se ficar vazio, o site mostra o texto em português também na versão EN.
 */
export default function EnTextField({ label, ...props }) {
  return (
    <TextField
      {...props}
      label={label ? `${label} (EN)` : "English"}
      placeholder="English version"
      fullWidth
      size="small"
      InputProps={{
        ...(props.InputProps || {}),
        startAdornment: (
          <InputAdornment position="start">
            <span className="ibtm-admin-en-badge">EN</span>
          </InputAdornment>
        ),
      }}
    />
  );
}
