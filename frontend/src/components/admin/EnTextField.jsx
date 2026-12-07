import TextField from "./LockedTextField";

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
    />
  );
}
