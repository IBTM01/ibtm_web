import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { LifeBuoy, Send, CheckCircle2, AlertCircle, Paperclip, X, Home, Mail, Phone, Clock } from "lucide-react";
import { Box, Stack, TextField, MenuItem, Button, CircularProgress, RadioGroup, FormControlLabel, Radio, FormLabel } from "@mui/material";

import { sendSupportRequest } from "../api/supportRequests";
import { uploadFile } from "../api/uploads";
import ibtmLogo from "../assets/ibtm-logo.png";

const REQUEST_TYPE_KEYS = ["suporte_tecnico", "problema", "manutencao", "duvida_sistema", "outro"];
const PRODUCT_KEYS = ["T24", "KUKURA", "OUTRO"];

const INITIAL_FORM = {
  product: "T24",
  firstName: "",
  lastName: "",
  companyName: "",
  email: "",
  subject: "",
  requestType: "",
  message: "",
};

/*
  PEDIDOS DE SUPORTE — página própria (rota "/suporte"), com o
  mesmo "esqueleto" visual da Administração (rail escura + barra
  lateral branca + área principal), em vez do cabeçalho/rodapé do
  site público — para ficar com o aspecto de um portal próprio.

  Continua a ser uma página pública (sem sessão nenhuma) — é só o
  layout que é partilhado com a Administração, não o acesso.
*/
export default function Support() {
  const { t } = useTranslation();
  const REQUEST_TYPES = REQUEST_TYPE_KEYS.map((value) => ({ value, label: t(`support.requestTypes.${value}`) }));
  const PRODUCT_OPTIONS = PRODUCT_KEYS.map((value) => ({ value, label: t(`support.products.${value}`) }));
  const [form, setForm] = useState(INITIAL_FORM);
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [uploading, setUploading] = useState(false);

  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileSelected = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    uploadFile(file)
      .then((url) => {
        setAttachmentUrl(url);
        setAttachmentName(file.name);
      })
      .catch(() => setError(true))
      .finally(() => setUploading(false));

    event.target.value = "";
  };

  const removeAttachment = () => {
    setAttachmentUrl("");
    setAttachmentName("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSending(true);
    setError(false);

    sendSupportRequest({ ...form, attachmentUrl: attachmentUrl || null })
      .then(() => {
        setSent(true);
        setForm(INITIAL_FORM);
        removeAttachment();
      })
      .catch(() => setError(true))
      .finally(() => setSending(false));
  };

  return (
    <div className="ibtm-admin">
      {/* Rail escura — sem secções para trocar (só há este
          formulário), fica só a marca e o regresso ao site. */}
      <nav className="ibtm-admin-rail">
        <div className="ibtm-admin-rail-mark">
          <img src={ibtmLogo} alt="IBTM" />
        </div>
        <div className="ibtm-admin-rail-items">
          <span className="ibtm-admin-rail-btn ibtm-is-active" title={t("support.railTitle")}>
            <LifeBuoy size={18} />
          </span>
        </div>
        <Link to="/home" className="ibtm-admin-rail-btn ibtm-admin-rail-exit" title={t("support.backToSite")} aria-label={t("support.backToSite")}>
          <Home size={18} />
        </Link>
      </nav>

      {/* Barra lateral branca — em vez de secções da Administração,
          mostra quem está a preencher onde pode obter ajuda por
          outras vias, enquanto não recebe resposta ao pedido. */}
      <aside className="ibtm-admin-sidebar">
        <div className="ibtm-admin-profile">
          <span className="ibtm-admin-profile-avatar">
            <img src={ibtmLogo} alt="IBTM" style={{ width: 22, height: "auto" }} />
          </span>
          <div className="ibtm-admin-profile-info">
            <strong>IBTM</strong>
            <small>{t("support.sidebarPortal")}</small>
          </div>
        </div>

        <p className="ibtm-admin-sidebar-heading">{t("support.sidebarHeading")}</p>

        <div className="ibtm-admin-sidebar-group">
          <span className="ibtm-admin-sidebar-group-label">{t("support.sidebarGroupLabel")}</span>

          <a href="mailto:info@ibtm.co.mz" className="ibtm-admin-sidebar-item">
            <Mail size={16} />
            <span>info@ibtm.co.mz</span>
          </a>
          <a href="tel:+258825310347" className="ibtm-admin-sidebar-item">
            <Phone size={16} />
            <span>+258 82 5310 347</span>
          </a>
          <span className="ibtm-admin-sidebar-item" style={{ cursor: "default" }}>
            <Clock size={16} />
            <span>{t("support.sidebarResponseTime")}</span>
          </span>
        </div>
      </aside>

      <main className="ibtm-admin-main">
        <div className="ibtm-admin-main-sticky">
          <div className="ibtm-admin-header">
            <h1>{t("support.title")}</h1>
            <p>{t("support.subtitle")}</p>
          </div>
        </div>

        <div className="ibtm-admin-main-scroll">
          <div className="ibtm-support-card">
            {sent && (
              <p className="ibtm-contact-form-success">
                <CheckCircle2 size={18} />
{t("support.success")}
              </p>
            )}

            {error && (
              <p className="ibtm-contact-form-error">
                <AlertCircle size={18} />
{t("support.error")}
              </p>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2.4 }}>
              <div className="ibtm-support-product-field">
                <FormLabel id="support-product-label" className="ibtm-support-product-label">
                  {t("support.productQuestion")}
                </FormLabel>
                <RadioGroup
                  row
                  aria-labelledby="support-product-label"
                  name="product"
                  value={form.product}
                  onChange={handleChange}
                >
                  {PRODUCT_OPTIONS.map((option) => (
                    <FormControlLabel key={option.value} value={option.value} control={<Radio size="small" />} label={option.label} />
                  ))}
                </RadioGroup>
              </div>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2.4}>
                <TextField label={t("support.firstName")} name="firstName" value={form.firstName} onChange={handleChange} required fullWidth size="small" />
                <TextField label={t("support.lastName")} name="lastName" value={form.lastName} onChange={handleChange} required fullWidth size="small" />
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2.4}>
                <TextField label={t("support.companyName")} name="companyName" value={form.companyName} onChange={handleChange} required fullWidth size="small" />
                <TextField label={t("support.email")} name="email" type="email" value={form.email} onChange={handleChange} required fullWidth size="small" />
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2.4}>
                <TextField label={t("support.subject")} name="subject" value={form.subject} onChange={handleChange} required fullWidth size="small" />

                <TextField
                  select
                  label={t("support.requestType")}
                  name="requestType"
                  value={form.requestType}
                  onChange={handleChange}
                  required
                  fullWidth
                  size="small"
                >
                  {REQUEST_TYPES.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

              <TextField
                label={t("support.message")}
                name="message"
                value={form.message}
                onChange={handleChange}
                required
                multiline
                rows={5}
                fullWidth
                size="small"
              />

              <div className="ibtm-support-attachment">
                {attachmentUrl ? (
                  <span className="ibtm-support-attachment-chip">
                    <Paperclip size={14} />
                    {attachmentName}
                    <button type="button" onClick={removeAttachment} aria-label={t("support.removeAttachment")}>
                      <X size={13} />
                    </button>
                  </span>
                ) : (
                  <label className="ibtm-support-attachment-btn">
                    {uploading ? <CircularProgress size={14} /> : <Paperclip size={14} />}
                    {uploading ? t("support.uploading") : t("support.attachFile")}
                    <input type="file" hidden onChange={handleFileSelected} disabled={uploading} />
                  </label>
                )}
              </div>

              <Button
                type="submit"
                variant="contained"
                disabled={sending || uploading}
                endIcon={sending ? <CircularProgress size={15} color="inherit" /> : <Send size={16} />}
                sx={{
                  alignSelf: "flex-start",
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: "10px",
                  px: 3.2,
                  py: 1.1,
                  backgroundColor: "#18181b",
                  "&:hover": { backgroundColor: "#000000" },
                }}
              >
                {sending ? t("support.sending") : t("support.send")}
              </Button>
            </Box>
          </div>
        </div>
      </main>
    </div>
  );
}