package com.ibtm.web.auth;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ibtm.web.users.User;
import com.ibtm.web.users.UserRepository;

@Service
public class AuthService {

    private static final Duration IDLE_TIMEOUT = Duration.ofMinutes(10);
    private static final Duration TOUCH_INTERVAL = Duration.ofSeconds(10);

    private final LoginSessionRepository sessionRepository;
    private final UserRepository userRepository;

    public AuthService(LoginSessionRepository sessionRepository, UserRepository userRepository) {
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
    }

    /** Uma sessão por utilizador: um novo login invalida as anteriores. */
    @Transactional
    public LoginSession createSession(Long userId) {
        sessionRepository.deleteByUserId(userId);

        LoginSession session = new LoginSession();
        session.setToken(UUID.randomUUID().toString());
        session.setUserId(userId);
        session.setCreatedAt(Instant.now());
        session.setLastActivityAt(session.getCreatedAt());
        return sessionRepository.save(session);
    }

    public void deleteSession(String token) {
        sessionRepository.deleteByToken(token);
    }

    public User resolveUser(String authorizationHeader) {
        String token = extractToken(authorizationHeader);
        if (token == null) return null;

        LoginSession session = sessionRepository.findByToken(token).orElse(null);
        if (session == null) return null;

        Instant now = Instant.now();
        Instant last = session.getLastActivityAt();
        if (last == null || Duration.between(last, now).compareTo(IDLE_TIMEOUT) > 0) {
            sessionRepository.deleteByToken(token);
            return null;
        }
        if (Duration.between(last, now).compareTo(TOUCH_INTERVAL) > 0) {
            sessionRepository.touch(session.getId(), now);
        }

        return userRepository.findById(session.getUserId()).orElse(null);
    }

    private String extractToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            return null;
        }
        return authorizationHeader.substring("Bearer ".length()).trim();
    }
}
