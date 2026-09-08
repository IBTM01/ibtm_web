import { WaveParticles } from "../components/wave-particles/WaveParticles";
import { useTranslation } from "react-i18next";
import ibtmLogo from "../assets/ibtm-logo.png";
import loginBackground from "../assets/login-background.jpg";

// Layout partilhado por todos os ecrãs de autenticação (login,
// criar o primeiro administrador, trocar palavra-passe) — painel
// esquerdo com o logótipo, nome e uma introdução curta, sobre o
// fundo de partículas do site; painel direito com o formulário em
// si, que cada página fornece como "children". A foto de fundo
// cobre a página toda, por trás do cartão.
export default function AuthLayout({ children }) {
  const { t } = useTranslation();
  return (
    <div className="ibtm-login" style={{ backgroundImage: `url(${loginBackground})` }}>
      <div className="ibtm-login-backdrop" aria-hidden="true" />

      <div className="ibtm-login-split">
        <div className="ibtm-login-brand">
          <WaveParticles config={{ showWave: false }} />
          <div className="ibtm-login-brand-overlay" aria-hidden="true" />

          <div className="ibtm-login-brand-content">
            <img src={ibtmLogo} alt="IBTM" className="ibtm-login-brand-logo" />
            <h1></h1>
            <p>
              {t("auth.brandTagline")}
            </p>
          </div>

          <p className="ibtm-login-brand-footer">© 2026 IBTM. {t("auth.rights")}</p>
        </div>

        <div className="ibtm-login-form-panel">{children}</div>
      </div>
    </div>
  );
}
