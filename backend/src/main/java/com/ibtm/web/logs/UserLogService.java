package com.ibtm.web.logs;

import java.time.Instant;

import org.springframework.stereotype.Service;

import com.ibtm.web.users.User;

/*
    Ponto único para registar actividade — chamado a partir do
    AuthController (login/logout/trocar palavra-passe) e do
    UserController (criar/editar/remover/repor palavra-passe de
    outros utilizadores).
*/
@Service
public class UserLogService {

    private final UserLogRepository repository;

    public UserLogService(UserLogRepository repository) {
        this.repository = repository;
    }

    public void log(User user, String action, String description) {
        UserLog entry = new UserLog();
        entry.setUserId(user.getId());
        entry.setUserName(user.getFirstName() + " " + user.getLastName());
        entry.setAction(action);
        entry.setDescription(description);
        entry.setCreatedAt(Instant.now());
        repository.save(entry);
    }

    // Login falhado — muitas vezes nem há utilizador identificado
    // (código de acesso errado), por isso não recebe um "User".
    public void logFailedLogin(String loginCodeAttempted) {
        UserLog entry = new UserLog();
        entry.setLoginCodeAttempted(loginCodeAttempted);
        entry.setAction("LOGIN_FAILED");
        entry.setDescription("Tentativa de login falhada com o código \"" + loginCodeAttempted + "\".");
        entry.setCreatedAt(Instant.now());
        repository.save(entry);
    }
}
