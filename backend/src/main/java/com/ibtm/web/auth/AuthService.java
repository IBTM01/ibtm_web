package com.ibtm.web.auth;

import java.time.Instant;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.ibtm.web.users.User;
import com.ibtm.web.users.UserRepository;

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
