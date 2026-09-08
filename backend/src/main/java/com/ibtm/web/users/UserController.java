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

/*
    Gestão de utilizadores do sistema — só um ADMIN pode ver, criar,
    editar ou remover (nunca um EDITOR, mesmo que esteja com sessão
    válida — ver "requireAdmin" em cada método). O código de acesso
    ("IBTM01", "IBTM02", ...) é sempre gerado aqui, nunca escolhido;
    a palavra-passe começa sempre em "123456", forçada a mudar no
    primeiro login.

    Cada acção aqui (criar, editar, repor palavra-passe, remover)
    fica registada em UserLogService — Definições -> Logs de
    Utilizador mostra isto tudo.
*/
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

    // Endpoint público (sem exigir sessão) — só diz se já existe
    // pelo menos um utilizador. A página de login usa isto para
    // saber se deve mostrar "Criar o primeiro administrador" em vez
    // do formulário de entrar.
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

    // Cargos já usados por outros utilizadores — o frontend sugere
    // estes ao escrever no campo "Cargo", sem obrigar a escolher de
    // uma lista fechada.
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
        // Excepção única: se ainda não existir NENHUM utilizador,
        // deixa criar o primeiro sem sessão — senão ninguém
        // conseguiria sequer entrar para criar alguém. Esse primeiro
        // fica sempre ADMIN, para poder gerir tudo desde o início.
        // A partir do segundo, só um ADMIN pode criar mais.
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

        // No arranque (bootstrap), quem criou é o próprio utilizador
        // criado — não há ninguém com sessão ainda.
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
                    existing.setFirstName(request.firstName());
                    existing.setLastName(request.lastName());
                    existing.setRole(request.role());
                    if (request.accessLevel() != null) {
                        existing.setAccessLevel(resolveAccessLevel(request.accessLevel()));
                    }
                    User saved = repository.save(existing);

                    userLogService.log(authService.resolveUser(authorization), "USER_UPDATED",
                            "Editou o utilizador " + saved.getFirstName() + " " + saved.getLastName() + " (" + saved.getLoginCode() + ").");

                    return ResponseEntity.ok(UserSummary.from(saved));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // A Administração não escolhe uma palavra-passe nova directamente
    // por esta via — repõe sempre a mesma por omissão ("123456") e
    // força a pessoa a trocá-la ao entrar outra vez, tal como
    // aconteceria com um utilizador criado de novo. Mais simples e
    // mais seguro do que deixar escrever uma palavra-passe à mão
    // aqui (que ficaria visível no ecrã de quem está a repor).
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

    // Próximo código livre — olha para o maior número já usado nos
    // códigos existentes (não para a quantidade de utilizadores),
    // para nunca repetir um código antigo mesmo depois de alguém
    // ser removido.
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
}
