package com.ibtm.web.users;

import java.time.Instant;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ibtm.web.auth.AuthService;
import com.ibtm.web.auth.PasswordUtil;
import com.ibtm.web.logs.UserLogService;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private static final Pattern LOGIN_CODE_PATTERN = Pattern.compile("IBTM(\\d+)");
    private static final String DEFAULT_PASSWORD = "123456";

    private final UserRepository repository;
    private final AuthService authService;
    private final UserLogService userLogService;

    public UserController(UserRepository repository, AuthService authService, UserLogService userLogService) {
        this.repository = repository;
        this.authService = authService;
        this.userLogService = userLogService;
    }

    @GetMapping("/exists")
    public ResponseEntity<Boolean> exists() {
        return ResponseEntity.ok(repository.count() > 0);
    }

    @GetMapping
    public ResponseEntity<List<UserSummary>> list(@RequestHeader(value = "Authorization", required = false) String authorization) {
        if (!isAdmin(authorization)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        List<UserSummary> users = repository.findAllByOrderByCreatedAtAsc().stream()
                .map(UserSummary::from)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @GetMapping("/roles")
    public ResponseEntity<List<String>> roles(@RequestHeader(value = "Authorization", required = false) String authorization) {
        if (authService.resolveUser(authorization) == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        List<String> roles = repository.findAll().stream()
                .map(User::getRole)
                .distinct()
                .collect(Collectors.toList());
        return ResponseEntity.ok(roles);
    }

    @PostMapping
    public ResponseEntity<UserSummary> create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody CreateUserRequest request) {
        boolean isBootstrap = repository.count() == 0;
        if (!isBootstrap && !isAdmin(authorization)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = new User();
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setRole(request.role());
        user.setAccessLevel(isBootstrap ? User.AccessLevel.ADMIN : resolveAccessLevel(request.accessLevel()));
        user.setLoginCode(nextLoginCode());
        user.setPasswordHash(PasswordUtil.hash(DEFAULT_PASSWORD));
        user.setMustChangePassword(true);
        user.setCreatedAt(Instant.now());

        User saved = repository.save(user);

        User actingUser = isBootstrap ? saved : authService.resolveUser(authorization);
        userLogService.log(actingUser, "USER_CREATED",
                "Criou o utilizador " + saved.getFirstName() + " " + saved.getLastName() + " (" + saved.getLoginCode() + ").");

        return ResponseEntity.ok(UserSummary.from(saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserSummary> update(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id,
            @RequestBody CreateUserRequest request) {
        if (!isAdmin(authorization)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return repository.findById(id)
                .map(existing -> {
                    String before = describe(existing);
                    existing.setFirstName(request.firstName());
                    existing.setLastName(request.lastName());
                    existing.setRole(request.role());
                    if (request.accessLevel() != null) {
                        existing.setAccessLevel(resolveAccessLevel(request.accessLevel()));
                    }
                    User saved = repository.save(existing);

                    userLogService.log(authService.resolveUser(authorization), "USER_UPDATED",
                            "Editou o utilizador " + saved.getFirstName() + " " + saved.getLastName() + " (" + saved.getLoginCode() + ").",
                            before, describe(saved));

                    return ResponseEntity.ok(UserSummary.from(saved));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/reset-password")
    public ResponseEntity<UserSummary> resetPassword(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id) {
        if (!isAdmin(authorization)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return repository.findById(id)
                .map(existing -> {
                    existing.setPasswordHash(PasswordUtil.hash(DEFAULT_PASSWORD));
                    existing.setMustChangePassword(true);
                    User saved = repository.save(existing);

                    userLogService.log(authService.resolveUser(authorization), "PASSWORD_RESET",
                            "Repôs a palavra-passe de " + saved.getFirstName() + " " + saved.getLastName() + " (" + saved.getLoginCode() + ").");

                    return ResponseEntity.ok(UserSummary.from(saved));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id) {
        if (!isAdmin(authorization)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return repository.findById(id)
                .map(existing -> {
                    userLogService.log(authService.resolveUser(authorization), "USER_DELETED",
                            "Removeu o utilizador " + existing.getFirstName() + " " + existing.getLastName() + " (" + existing.getLoginCode() + ").");
                    repository.deleteById(id);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private String nextLoginCode() {
        int max = repository.findAll().stream()
                .map(User::getLoginCode)
                .map(LOGIN_CODE_PATTERN::matcher)
                .filter(Matcher::matches)
                .mapToInt(matcher -> Integer.parseInt(matcher.group(1)))
                .max()
                .orElse(0);
        return String.format("IBTM%02d", max + 1);
    }

    private boolean isAdmin(String authorization) {
        User user = authService.resolveUser(authorization);
        return user != null && user.getAccessLevel() == User.AccessLevel.ADMIN;
    }

    private User.AccessLevel resolveAccessLevel(String value) {
        try {
            return User.AccessLevel.valueOf(value);
        } catch (Exception e) {
            return User.AccessLevel.EDITOR;
        }
    }

    public record CreateUserRequest(String firstName, String lastName, String role, String accessLevel) {
    }

    private String describe(User user) {
        return "Nome: " + user.getFirstName() + " " + user.getLastName()
                + "  |  Função: " + user.getRole()
                + "  |  Nível de acesso: " + user.getAccessLevel();
    }
}
