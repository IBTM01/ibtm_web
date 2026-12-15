package com.ibtm.web.config;

import org.springframework.web.servlet.HandlerInterceptor;

import com.ibtm.web.auth.AuthService;
import com.ibtm.web.users.User;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class SecurityInterceptor implements HandlerInterceptor {

    /** Utilizador da sessão, guardado no pedido para os logs saberem quem fez a alteração. */
    public static final String CURRENT_USER_ATTRIBUTE = "ibtm.currentUser";

    private final AuthService authService;

    public SecurityInterceptor(AuthService authService) {
        this.authService = authService;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String path = request.getRequestURI();
        String method = request.getMethod();

        if ("OPTIONS".equals(method)) {
            return true;
        }

        if (path.startsWith("/api/auth/sessions")) {
            return requireAdmin(request, response);
        }

        if (path.startsWith("/api/auth") || path.startsWith("/api/users") || path.startsWith("/api/uploads")) {
            return true;
        }

        if (path.startsWith("/api/cloudbox/dl/")) {
            // ligação assinada e temporária (validada no próprio controlador)
            return true;
        }

        if (path.startsWith("/api/cloudbox")) {
            return requireSession(request, response);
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
        request.setAttribute(CURRENT_USER_ATTRIBUTE, user);
        return true;
    }

    private boolean requireAdmin(HttpServletRequest request, HttpServletResponse response) throws Exception {
        User user = authService.resolveUser(request.getHeader("Authorization"));
        if (user == null) {
            unauthorized(response, "Sessão necessária.");
            return false;
        }
        request.setAttribute(CURRENT_USER_ATTRIBUTE, user);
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