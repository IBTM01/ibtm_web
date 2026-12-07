import { useRef, useState } from "react";
import { Upload, X, Loader2, Pencil } from "lucide-react";

import { uploadFile, resolveUploadUrl } from "../../api/uploads";
import { useFieldLock } from "./fieldLock";

export default function FileUploadField({ label, value, onChange, accept = "image/*" }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(false);
  const { locked, startEditing } = useFieldLock(value);

  const handlePick = () => inputRef.current?.click();

  const handleFileSelected = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(false);
    uploadFile(file)
      .then((url) => onChange(url))
      .catch(() => setError(true))
      .finally(() => setUploading(false));

    event.target.value = "";
  };

  const isVideo = accept.includes("video");

  return (
    <div className="ibtm-admin-upload">
      {label && <span className="ibtm-admin-upload-label">{label}</span>}

      <div className="ibtm-admin-upload-row">
        {value ? (
          <div className="ibtm-admin-upload-preview">
            {isVideo ? (
              <video src={resolveUploadUrl(value)} muted />
            ) : (
              <img src={resolveUploadUrl(value)} alt="" />
            )}
            {!locked && (
              <button type="button" className="ibtm-admin-upload-remove" onClick={() => onChange("")} aria-label="Remover ficheiro">
                <X size={13} />
              </button>
            )}
          </div>
        ) : (
          <div className="ibtm-admin-upload-empty">{isVideo ? "Sem vídeo" : "Sem imagem"}</div>
        )}

        {locked ? (
          <button type="button" className="ibtm-admin-upload-btn" onClick={startEditing}>
            <Pencil size={14} />
            Editar
          </button>
        ) : (
          <button type="button" className="ibtm-admin-upload-btn" onClick={handlePick} disabled={uploading}>
            {uploading ? <Loader2 size={14} className="ibtm-spin" /> : <Upload size={14} />}
            {uploading ? "A enviar…" : value ? "Substituir" : "Carregar"}
          </button>
        )}

        <input ref={inputRef} type="file" accept={accept} hidden onChange={handleFileSelected} />
      </div>

      {error && <p className="ibtm-admin-upload-error">Não foi possível enviar o ficheiro.</p>}
    </div>
  );
}
