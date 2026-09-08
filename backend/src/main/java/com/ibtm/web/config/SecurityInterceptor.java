package com.ibtm.web.config;

import org.springframework.web.servlet.HandlerInterceptor;

import com.ibtm.web.auth.AuthService;
import com.ibtm.web.users.User;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/*
    Regra única para proteger a Administração, sem ter de repetir a
    verificação em cada controller:

    - "/api/auth/**" e "/api/users/**" ficam de fora — já tratam da
      sua própria autenticação (o login tem de ficar público, e a
      criação do primeiro utilizador tem uma excepção própria);
      "/api/auth/sessions" é a única excepção — precisa mesmo de ser
      ADMIN, tratado aqui em baixo.
    - "/api/uploads" fica sempre público — é usado tanto pela
      Administração como pelo formulário de Suporte, que é público.
    - "/api/contact-messages" e "/api/support-requests": o envio
      (POST) é público — é assim que o site recebe pedidos de
      visitantes; tudo o resto (listar, mudar estado, apagar) exige
      sessão, porque é a Administração a gerir esses pedidos.
    - "/api/settings" e "/api/page-blocks" (Definições -> Geral e
      Aparência): exigem ADMIN especificamente — um EDITOR não deve
      mexer nisto. Excepção: "/api/settings/track-visit" é sempre
      público — é chamado pela página principal do site a cada
      visita, para contar visitas na Visão Geral.
    - "/api/revisions" (histórico de versões): exige sessão (ADMIN
      ou EDITOR) para tudo, incluindo GET — não é conteúdo público,
      é só para a Administração consultar/restaurar.
    - "/api/user-logs" (Definições -> Logs de Utilizador): exige
      ADMIN especificamente, tudo, incluindo GET.
    - Todos os outros "/api/**" (Sobre Nós, Galeria, Serviços,
      Contactos, etc.): a LEITURA (GET) fica pública, porque é o que
      o site mostra aos visitantes; criar/editar/apagar exige sessão
      (ADMIN ou EDITOR, qualquer um dos dois).
*/
public class SecurityInterceptor implements HandlerInterceptor {

    private final AuthService authService;

    public SecurityInterceptor(AuthService authService) {
        this.authService = authService;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String path = request.getRequestURI();
        String method = request.getMethod();

        // Pedidos "preflight" do CORS (OPTIONS) nunca trazem o
        // cabeçalho Authorization — o browser manda-os antes do
        // pedido real, só para confirmar que é permitido. Se caírem
        // nas verificações de sessão/admin em baixo, levam sempre
        // 401, e o browser bloqueia o pedido real por CORS antes de
        // este sequer chegar ao backend. Têm de passar sempre.
        if ("OPTIONS".equals(method)) {
            return true;
        }

        if (path.startsWith("/api/auth/sessions")) {
            return requireAdmin(request, response);
        }

        if (path.startsWith("/api/auth") || path.startsWith("/api/users") || path.startsWith("/api/uploads")) {
            return true;
        }

        if (path.equals("/api/settings/track-visit")) {
            return true;
        }

        if (path.startsWith("/api/settings") || path.startsWith("/api/page-blocks")) {
            if ("GET".equals(method)) {
                return true;
            }
            return requireAdmin(request, response);
        }

        if (path.startsWith("/api/revisions")) {
            return requireSession(request, response);
        }

        if (path.startsWith("/api/user-logs")) {
            return requireAdmin(request, response);
        }

        boolean isPublicSubmission = path.startsWith("/api/contact-messages") || path.startsWith("/api/support-requests");

        boolean allowedWithoutSession = isPublicSubmission ? "POST".equals(method) : "GET".equals(method);

        if (allowedWithoutSession) {
            return true;
        }

        return requireSession(request, response);
    }

    private boolean requireSession(HttpServletRequest request, HttpServletResponse response) throws Exception {
        User user = authService.resolveUser(request.getHeader("Authorization"));
        if (user == null) {
            unauthorized(response, "Sessão necessária.");
            return false;
        }
        return true;
    }

    private boolean requireAdmin(HttpServletRequest request, HttpServletResponse response) throws Exception {
        User user = authService.resolveUser(request.getHeader("Authorization"));
        if (user == null) {
            unauthorized(response, "Sessão necessária.");
            return false;
        }
        if (user.getAccessLevel() != User.AccessLevel.ADMIN) {
            unauthorized(response, "Só um administrador pode fazer isto.");
            return false;
        }
        return true;
    }

    private void unauthorized(HttpServletResponse response, String message) throws Exception {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.getWriter().write("{\"error\":\"" + message + "\"}");
    }
}