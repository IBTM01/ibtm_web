import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { PhoneCall, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { Box, Stack, TextField, MenuItem, Button, CircularProgress } from "@mui/material";

import useReveal, { revealClass } from "../hooks/useReveal";
import contactPhoto from "../assets/contacto-atendimento.png";
import { sendContactMessage } from "../api/contactMessages";
import { getContactContent } from "../api/contactContent";
import { resolveContactIcon } from "../config/contactIcons";

/*
  CONTACTOS — hero (texto + foto) seguido de dois cartões: os dados
  de contacto (mais pequeno, com botão de ligar directo) e o
  formulário (maior).

  O texto desta secção (cabeçalho + lista de contactos) já vem do
  backend (GET /api/contact-content) — os valores aqui em baixo
  (DEFAULT_CONTENT) servem só de reserva, enquanto o pedido não
  responde ou se o backend estiver em baixo.

  O formulário grava a sério no backend (POST /api/contact-
  messages) — cada envio aparece de imediato em "Administração →
  Mensagens de Contacto". Os "Tipo de Mensagem" continuam fixos
  aqui por agora.
*/

const DEFAULT_CONTENT = {
  heroEyebrow: "Contactos",
  heroTitle: "Entre em contacto connosco",
  heroSubtitle: "Vamos nos conectar e discutir como podemos trabalhar juntos para alcançar os seus objectivos.",
  infoCardTitle: "Informações de Contacto",
  formCardTitle: "Envie-nos uma mensagem",
  items: [
    { id: "d1", icon: "map-pin", label: "Endereço", value: "Avenida Kenneth Kaunda, N.1202, Bairro da Sommershield, Maputo – Moçambique", href: null },
    { id: "d2", icon: "phone", label: "Telefone", value: "+258 82 5310 347", href: "tel:+258825310347" },
    { id: "d3", icon: "smartphone", label: "Telemóvel", value: "+258 82 0728 316", href: "tel:+258820728316" },
    { id: "d4", icon: "mail", label: "E-mail", value: "info@ibtm.co.mz", href: "mailto:info@ibtm.co.mz" },
  ],
};

const MESSAGE_TYPE_KEYS = ["duvida", "sugestao", "reclamacao", "elogio", "suporte"];

const INITIAL_FORM = { nome: "", email: "", assunto: "", tipo: "", mensagem: "" };

export default function Contact() {
  const { t } = useTranslation();
  const MESSAGE_TYPES = MESSAGE_TYPE_KEYS.map((value) => ({ value, label: t(`contact.messageTypes.${value}`) }));
  const [heroRef, heroVisible] = useReveal();
  const [cardsRef, cardsVisible] = useReveal();

  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [form, setForm] = useState(INITIAL_FORM);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    getContactContent()
      .then((data) => setContent(data))
      .catch(() => {
        // Backend indisponível — fica com o texto por omissão.
      });
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSending(true);
    setError(false);

    sendContactMessage({
      name: form.nome,
      email: form.email,
      subject: form.assunto,
      messageType: form.tipo,
      message: form.mensagem,
    })
      .then(() => {
        setSent(true);
        setForm(INITIAL_FORM);
      })
      .catch(() => setError(true))
      .finally(() => setSending(false));
  };

  const phoneItem = content.items.find((item) => item.href?.startsWith("tel:"));

  return (
    <section className="ibtm-contact" id="contactos">
      {/* ============ HERO ============ */}
      <div ref={heroRef} className={revealClass("ibtm-contact-hero", heroVisible)}>
        <div className="ibtm-contact-hero-text">
          <p className="ibtm-section-eyebrow ibtm-contact-eyebrow">{content.heroEyebrow}</p>
          <h2 className="ibtm-hero-title ibtm-contact-hero-title">{content.heroTitle}</h2>
          <p className="ibtm-hero-sub">{content.heroSubtitle}</p>
        </div>

        <div className="ibtm-contact-hero-photo">
          <span className="ibtm-contact-photo-glow" aria-hidden="true" />
          <img src={contactPhoto} alt="Consultora da IBTM pronta para o atender" />
        </div>
      </div>

      {/* ============ CARTÕES ============ */}
      <div ref={cardsRef} className={revealClass("ibtm-contact-cards", cardsVisible)}>
        {/* cartão pequeno — dados de contacto */}
        <div className="ibtm-contact-info-card">
          <h3>{content.infoCardTitle}</h3>

          <ul className="ibtm-contact-info-list">
            {content.items.map((item, index) => {
              const Icon = resolveContactIcon(item.icon, index);
              return (
                <li key={item.id} className="ibtm-contact-info-item">
                  <span className="ibtm-contact-info-icon">
                    <Icon size={17} />
                  </span>
                  <div>
                    <span className="ibtm-contact-info-label">{item.label}</span>
                    {item.href ? (
                      <a href={item.href} className="ibtm-contact-info-value">
                        {item.value}
                      </a>
                    ) : (
                      <span className="ibtm-contact-info-value">{item.value}</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {phoneItem && (
            <a href={phoneItem.href} className="ibtm-contact-call-btn">
              <PhoneCall size={15} />
              {t("contact.callNow")}
            </a>
          )}
        </div>

        {/* cartão grande — formulário */}
        <div className="ibtm-contact-form-card">
          <h3>{content.formCardTitle}</h3>

          {sent && (
            <p className="ibtm-contact-form-success">
              <CheckCircle2 size={18} />
{t("contact.success")}
            </p>
          )}

          {error && (
            <p className="ibtm-contact-form-error">
              <AlertCircle size={18} />
{t("contact.error")}
            </p>
          )}

          <Box
            component="form"
            className="ibtm-contact-form"
            onSubmit={handleSubmit}
            sx={{ display: "flex", flexDirection: "column", gap: 2.4 }}
          >
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2.4}>
              <TextField
                label={t("contact.name")}
                name="nome"
                value={form.nome}
                onChange={handleChange}
                required
                fullWidth
                size="small"
              />

              <TextField
                label={t("contact.email")}
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                fullWidth
                size="small"
              />
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2.4}>
              <TextField
                label={t("contact.subject")}
                name="assunto"
                value={form.assunto}
                onChange={handleChange}
                required
                fullWidth
                size="small"
              />

              <TextField
                select
                label={t("contact.messageType")}
                name="tipo"
                value={form.tipo}
                onChange={handleChange}
                required
                fullWidth
                size="small"
              >
                {MESSAGE_TYPES.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <TextField
              label={t("contact.message")}
              name="mensagem"
              value={form.mensagem}
              onChange={handleChange}
              required
              multiline
              rows={5}
              fullWidth
              size="small"
            />

            <Button
              type="submit"
              variant="contained"
              disabled={sending}
              endIcon={sending ? <CircularProgress size={15} color="inherit" /> : <Send size={16} />}
              sx={{
                alignSelf: "flex-start",
                textTransform: "none",
                fontWeight: 700,
                borderRadius: "10px",
                px: 3.2,
                py: 1.1,
                backgroundColor: "#052E5E",
                "&:hover": { backgroundColor: "#031F42" },
              }}
            >
              {sending ? t("contact.sending") : t("contact.send")}
            </Button>
          </Box>
        </div>
      </div>
    </section>
  );
}
