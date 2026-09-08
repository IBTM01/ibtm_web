package com.ibtm.web.auth;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ibtm.web.users.User;
import com.ibtm.web.users.UserRepository;
import com.ibtm.web.users.UserSummary;
import com.ibtm.web.logs.UserLogService;

/*
    Entrar/sair da Administração:
      POST   /api/auth/login            -> {loginCode, password} ->
                                            {token, user}
      GET    /api/auth/me               -> devolve o utilizador da
                                            sessão actual (o frontend
                                            usa isto ao abrir a app,
                                            para saber se o token
                                            guardado ainda é válido)
      POST   /api/auth/change-password  -> {newPassword} -> troca a
                                            palavra-passe e desliga
                                            "mustChangePassword"
      POST   /api/auth/logout           -> apaga a sessão actual
      GET    /api/auth/sessions          -> lista todas as sessões
                                            activas (Definições ->
                                            Segurança)
      DELETE /api/auth/sessions/{id}     -> termina uma sessão
                                            específica (obrigar
                                            alguém a voltar a entrar)

    Sem limite de tentativas nem bloqueio automático por agora —
    fica para uma fase de segurança mais avançada, se vier a ser
    precisa.
*/
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final LoginSessionRepository sessionRepository;
    private final AuthService authService;
    private final UserLogService userLogService;

    public AuthController(UserRepository userRepository, LoginSessionRepository sessionRepository, AuthService authService, UserLogService userLogService) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.authService = authService;
        this.userLogService = userLogService;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        String loginCode = body.get("loginCode");
        String password = body.get("password");

        return userRepository.findByLoginCode(loginCode)
                .filter(user -> PasswordUtil.matches(password, user.getPasswordHash()))
                .map(user -> {
                    LoginSession session = authService.createSession(user.getId());
                    userLogService.log(user, "LOGIN_SUCCESS", "Entrou na Administração.");
                    return ResponseEntity.ok(Map.<String, Object>of(
                            "token", session.getToken(),
                            "user", UserSummary.from(user)));
                })
                .orElseGet(() -> {
                    userLogService.logFailedLogin(loginCode);
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                            .body(Map.of("error", "Código de acesso ou palavra-passe incorrectos."));
                });
    }

    @GetMapping("/me")
    public ResponseEntity<UserSummary> me(@RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.resolveUser(authorization);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(UserSummary.from(user));
    }

    @PostMapping("/change-password")
    public ResponseEntity<UserSummary> changePassword(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody Map<String, String> body) {
        User user = authService.resolveUser(authorization);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String newPassword = body.get("newPassword");
        user.setPasswordHash(PasswordUtil.hash(newPassword));
        user.setMustChangePassword(false);
        userRepository.save(user);
        userLogService.log(user, "PASSWORD_CHANGED", "Trocou a própria palavra-passe.");

        return ResponseEntity.ok(UserSummary.from(user));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.resolveUser(authorization);
        if (user != null) {
            userLogService.log(user, "LOGOUT", "Saiu da Administração.");
        }
        if (authorization != null && authorization.startsWith("Bearer ")) {
            authService.deleteSession(authorization.substring("Bearer ".length()).trim());
        }
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<SessionSummary>> sessions(@RequestHeader(value = "Authorization", required = false) String authorization) {
        if (authService.resolveUser(authorization) == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String currentToken = extractToken(authorization);

        List<SessionSummary> summaries = sessionRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(session -> {
                    User user = userRepository.findById(session.getUserId()).orElse(null);
                    return new SessionSummary(
                            session.getId(),
                            user != null ? user.getFirstName() : "(utilizador removido)",
                            user != null ? user.getLastName() : "",
                            user != null ? user.getLoginCode() : "",
                            session.getCreatedAt(),
                            session.getToken().equals(currentToken));
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(summaries);
    }

    @DeleteMapping("/sessions/{id}")
    public ResponseEntity<Void> revokeSession(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id) {
        if (authService.resolveUser(authorization) == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        if (!sessionRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        sessionRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private String extractToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            return null;
        }
        return authorizationHeader.substring("Bearer ".length()).trim();
    }
}
