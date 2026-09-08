package com.ibtm.web.auth;

import java.time.Instant;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.ibtm.web.users.User;
import com.ibtm.web.users.UserRepository;

/*
    Ponto único para validar sessões — usado pelo AuthController
    (login/logout/trocar palavra-passe) e por qualquer outro
    controller que precise de exigir sessão (ex: UserController, o
    de gerir os utilizadores).

    Nada de expirar sessões por agora (fica para mais tarde, junto
    com "lembrar-me"/"sair de todos os dispositivos" — combinado).
*/
@Service
public class AuthService {

    private final LoginSessionRepository sessionRepository;
    private final UserRepository userRepository;

    public AuthService(LoginSessionRepository sessionRepository, UserRepository userRepository) {
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
    }

    public LoginSession createSession(Long userId) {
        LoginSession session = new LoginSession();
        session.setToken(UUID.randomUUID().toString());
        session.setUserId(userId);
        session.setCreatedAt(Instant.now());
        return sessionRepository.save(session);
    }

    public void deleteSession(String token) {
        sessionRepository.deleteByToken(token);
    }

    // Devolve o utilizador da sessão, ou null se o token não for
    // válido (em falta, expirado, etc.) — quem chama decide o que
    // fazer (normalmente devolver 401).
    public User resolveUser(String authorizationHeader) {
        String token = extractToken(authorizationHeader);
        if (token == null) return null;

        return sessionRepository.findByToken(token)
                .flatMap(session -> userRepository.findById(session.getUserId()))
                .orElse(null);
    }

    private String extractToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            return null;
        }
        return authorizationHeader.substring("Bearer ".length()).trim();
    }
}
