import { useMemo, useState } from "react";
import { Popover, ToggleButtonGroup, ToggleButton, Slider, TextField } from "@mui/material";

// Converte #RRGGBB (+ opacidade 0-100) num hex de 8 dígitos
// (#RRGGBBAA), que é o que guardamos como valor CSS.
function toHex8(hex6, opacityPercent) {
  const alpha = Math.round((opacityPercent / 100) * 255);
  const alphaHex = alpha.toString(16).padStart(2, "0");
  return `${hex6}${alphaHex}`;
}

// Lê um hex de 8 dígitos (ou 6, sem transparência) e devolve
// {hex6, opacityPercent} — usado para pré-preencher o selector a
// partir do valor já guardado.
function parseHex(value) {
  const match = /^#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/.exec(value || "");
  if (!match) return { hex6: "#052e5e", opacityPercent: 100 };
  const hex6 = `#${match[1]}`;
  const opacityPercent = match[2] ? Math.round((parseInt(match[2], 16) / 255) * 100) : 100;
  return { hex6, opacityPercent };
}

// Tentativa simples de ler um "linear-gradient(ANGdeg, COR1, COR2)"
// já guardado — se não conseguir, usa valores por omissão.
function parseGradient(value) {
  const match = /^linear-gradient\((\d+)deg,\s*(#[0-9a-fA-F]{6,8}),\s*(#[0-9a-fA-F]{6,8})\)$/.exec(value || "");
  if (!match) return { angle: 135, from: "#052e5e", to: "#1f7fbf" };
  return { angle: Number(match[1]), from: match[2].slice(0, 7), to: match[3].slice(0, 7) };
}

export default function ColorPickerField({ label, value, onChange }) {
  const [anchorEl, setAnchorEl] = useState(null);

  const isGradient = (value || "").startsWith("linear-gradient(");
  const [mode, setMode] = useState(isGradient ? "gradient" : "solid");

  const initialSolid = useMemo(() => parseHex(isGradient ? "" : value), []); // eslint-disable-line react-hooks/exhaustive-deps
  const initialGradient = useMemo(() => parseGradient(isGradient ? value : ""), []); // eslint-disable-line react-hooks/exhaustive-deps

  const [hex6, setHex6] = useState(initialSolid.hex6);
  const [opacity, setOpacity] = useState(initialSolid.opacityPercent);
  const [gradFrom, setGradFrom] = useState(initialGradient.from);
  const [gradTo, setGradTo] = useState(initialGradient.to);
  const [angle, setAngle] = useState(initialGradient.angle);

  const open = Boolean(anchorEl);

  const emit = (nextMode, patch = {}) => {
    const state = {
      hex6, opacity, gradFrom, gradTo, angle,
      ...patch,
    };
    if (nextMode === "gradient") {
      onChange(`linear-gradient(${state.angle}deg, ${state.gradFrom}, ${state.gradTo})`);
    } else {
      onChange(toHex8(state.hex6, state.opacity));
    }
  };

  return (
    <div className="ibtm-color-field">
      {label && <span className="ibtm-block-form-label">{label}</span>}

      <button
        type="button"
        className="ibtm-color-swatch-btn"
        onClick={(event) => setAnchorEl(event.currentTarget)}
      >
        <span className="ibtm-color-swatch" style={{ background: value }} />
        <span>{isGradient || mode === "gradient" ? "Gradiente" : "Cor sólida"}</span>
      </button>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <div className="ibtm-color-popover">
          <ToggleButtonGroup
            value={mode}
            exclusive
            size="small"
            onChange={(_, next) => {
              if (!next) return;
              setMode(next);
              emit(next);
            }}
          >
            <ToggleButton value="solid" sx={{ textTransform: "none" }}>Cor sólida</ToggleButton>
            <ToggleButton value="gradient" sx={{ textTransform: "none" }}>Gradiente</ToggleButton>
          </ToggleButtonGroup>

          {mode === "solid" && (
            <>
              <div className="ibtm-color-row">
                <input
                  type="color"
                  value={hex6}
                  onChange={(event) => {
                    setHex6(event.target.value);
                    emit("solid", { hex6: event.target.value });
                  }}
                />
                <TextField
                  value={hex6}
                  onChange={(event) => {
                    setHex6(event.target.value);
                    if (/^#[0-9a-fA-F]{6}$/.test(event.target.value)) emit("solid", { hex6: event.target.value });
                  }}
                  size="small"
                  sx={{ width: 120 }}
                />
              </div>

              <div className="ibtm-color-slider-row">
                <span>Transparência</span>
                <Slider
                  value={opacity}
                  min={0}
                  max={100}
                  onChange={(_, next) => {
                    setOpacity(next);
                    emit("solid", { opacity: next });
                  }}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(v) => `${v}%`}
                />
              </div>
            </>
          )}

          {mode === "gradient" && (
            <>
              <div className="ibtm-color-row">
                <input
                  type="color"
                  value={gradFrom}
                  onChange={(event) => {
                    setGradFrom(event.target.value);
                    emit("gradient", { gradFrom: event.target.value });
                  }}
                />
                <TextField
                  label="De"
                  value={gradFrom}
                  onChange={(event) => {
                    setGradFrom(event.target.value);
                    if (/^#[0-9a-fA-F]{6}$/.test(event.target.value)) emit("gradient", { gradFrom: event.target.value });
                  }}
                  size="small"
                  sx={{ width: 120 }}
                />
              </div>

              <div className="ibtm-color-row">
                <input
                  type="color"
                  value={gradTo}
                  onChange={(event) => {
                    setGradTo(event.target.value);
                    emit("gradient", { gradTo: event.target.value });
                  }}
                />
                <TextField
                  label="Até"
                  value={gradTo}
                  onChange={(event) => {
                    setGradTo(event.target.value);
                    if (/^#[0-9a-fA-F]{6}$/.test(event.target.value)) emit("gradient", { gradTo: event.target.value });
                  }}
                  size="small"
                  sx={{ width: 120 }}
                />
              </div>

              <div className="ibtm-color-slider-row">
                <span>Ângulo</span>
                <Slider
                  value={angle}
                  min={0}
                  max={360}
                  onChange={(_, next) => {
                    setAngle(next);
                    emit("gradient", { angle: next });
                  }}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(v) => `${v}°`}
                />
              </div>
            </>
          )}

          <div className="ibtm-color-preview" style={{ background: value }} />
        </div>
      </Popover>
    </div>
  );
}
