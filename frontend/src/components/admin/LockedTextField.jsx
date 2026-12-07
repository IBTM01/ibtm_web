import { TextField as MuiTextField, InputAdornment, IconButton } from "@mui/material";
import { Pencil } from "lucide-react";

import { useFieldLock } from "./fieldLock";

const LOCKED_SX = {
  "& .MuiInputBase-root.Mui-disabled": { backgroundColor: "#f4f4f5" },
  "& .MuiInputBase-input.Mui-disabled": { WebkitTextFillColor: "#3f3f46" },
  "& .MuiSelect-select.Mui-disabled": { WebkitTextFillColor: "#3f3f46" },
};

/**
 * Substitui o TextField do MUI nos editores da administração.
 * Se o campo já tem conteúdo guardado fica desactivado, com um lápis para o desbloquear.
 * Aceita InputProps/SelectProps (formato antigo) e converte para slotProps (MUI 9).
 */
export default function TextField({
  value,
  onChange,
  disabled,
  InputProps,
  SelectProps,
  slotProps,
  sx,
  multiline,
  select,
  ...rest
}) {
  const { locked, startEditing } = useFieldLock(value);
  const showLock = locked && !disabled;

  const handleChange = (event) => {
    startEditing();
    if (onChange) onChange(event);
  };

  const baseInput = { ...(InputProps || {}), ...(slotProps?.input || {}) };
  const baseSelect = { ...(SelectProps || {}), ...(slotProps?.select || {}) };

  const lockAdornment = (
    <InputAdornment position="end" sx={multiline ? { alignSelf: "flex-start", mt: "10px" } : undefined}>
      <IconButton size="small" edge="end" onClick={startEditing} aria-label="Editar" title="Editar">
        <Pencil size={15} />
      </IconButton>
    </InputAdornment>
  );

  const input = showLock
    ? {
        ...baseInput,
        endAdornment: (
          <>
            {baseInput.endAdornment}
            {lockAdornment}
          </>
        ),
      }
    : baseInput;

  const selectProps = select && showLock ? { ...baseSelect, IconComponent: () => null } : baseSelect;
  const sxList = [LOCKED_SX, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])];

  return (
    <MuiTextField
      {...rest}
      select={select}
      multiline={multiline}
      value={value}
      onChange={handleChange}
      disabled={disabled || showLock}
      slotProps={{ ...(slotProps || {}), input, select: selectProps }}
      sx={sxList}
    />
  );
}
