package com.ibtm.web.logs;

import java.time.Instant;

import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ibtm.web.config.SecurityInterceptor;
import com.ibtm.web.users.User;

@Service
public class UserLogService {

    private final UserLogRepository repository;
    private final ObjectMapper objectMapper;
    private final ChangeDiffService diffService;

    public UserLogService(UserLogRepository repository, ObjectMapper objectMapper, ChangeDiffService diffService) {
        this.repository = repository;
        this.objectMapper = objectMapper;
        this.diffService = diffService;
    }

    public void log(User user, String action, String description) {
        log(user, action, description, null, null);
    }

    public void log(User user, String action, String description, String before, String after) {
        UserLog entry = new UserLog();
        entry.setUserId(user.getId());
        entry.setUserName(user.getFirstName() + " " + user.getLastName());
        entry.setAction(action);
        entry.setDescription(description);
        entry.setChangeBefore(before);
        entry.setChangeAfter(after);
        entry.setCreatedAt(Instant.now());
        repository.save(entry);
    }

    public void logFailedLogin(String loginCodeAttempted) {
        UserLog entry = new UserLog();
        entry.setLoginCodeAttempted(loginCodeAttempted);
        entry.setAction("LOGIN_FAILED");
        entry.setDescription("Tentativa de login falhada com o código \"" + loginCodeAttempted + "\".");
        entry.setCreatedAt(Instant.now());
        repository.save(entry);
    }

    /** Foto do estado actual de um conteúdo, para comparar depois da edição. */
    public JsonNode snapshotOf(Object content) {
        try {
            return objectMapper.valueToTree(content);
        } catch (Exception e) {
            return null;
        }
    }

    /** Regista uma edição de conteúdo com o que estava antes e o que ficou. */
    public void logContentChange(String description, JsonNode before, Object after) {
        try {
            User user = currentUser();
            if (user == null || before == null) {
                return;
            }
            ChangeDiffService.Diff diff = diffService.diff(before, objectMapper.valueToTree(after));
            if (diff.isEmpty()) {
                return;
            }
            log(user, "CONTENT_UPDATED", description, diff.before(), diff.after());
        } catch (Exception ignored) {
            // o log nunca deve impedir que a gravação do conteúdo aconteça
        }
    }

    public void logContentCreated(String description, JsonNode created) {
        try {
            User user = currentUser();
            if (user == null) {
                return;
            }
            log(user, "CONTENT_CREATED", description, "(novo registo)", diffService.summarize(created));
        } catch (Exception ignored) {
        }
    }

    public void logContentDeleted(String description, JsonNode removed) {
        try {
            User user = currentUser();
            if (user == null) {
                return;
            }
            log(user, "CONTENT_DELETED", description, diffService.summarize(removed), "(removido)");
        } catch (Exception ignored) {
        }
    }

    private User currentUser() {
        if (!(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes)) {
            return null;
        }
        Object user = attributes.getRequest().getAttribute(SecurityInterceptor.CURRENT_USER_ATTRIBUTE);
        return user instanceof User ? (User) user : null;
    }
}
