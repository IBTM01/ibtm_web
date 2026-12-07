package com.ibtm.web.logs;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ibtm.web.export.ExportService;

@RestController
@RequestMapping("/api/user-logs")
public class UserLogController {

    private static final ZoneId ZONE = ZoneId.of("Africa/Maputo");

    private final UserLogRepository repository;
    private final ExportService exportService;
    private final LogPdfService logPdfService;

    public UserLogController(UserLogRepository repository, ExportService exportService, LogPdfService logPdfService) {
        this.repository = repository;
        this.exportService = exportService;
        this.logPdfService = logPdfService;
    }

    @GetMapping
    public List<UserLog> list(
            @RequestParam(required = false) String date,
            @RequestParam(required = false) Long userId) {
        LocalDate day = parseDay(date);
        Instant start = day.atStartOfDay(ZONE).toInstant();
        Instant end = day.plusDays(1).atStartOfDay(ZONE).toInstant();

        if (userId != null) {
            return repository.findAllByUserIdAndCreatedAtBetweenOrderByCreatedAtDesc(userId, start, end);
        }
        return repository.findAllByCreatedAtBetweenOrderByCreatedAtDesc(start, end);
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> export(
            @RequestParam(required = false) String date,
            @RequestParam(required = false) Long userId,
            @RequestParam(defaultValue = "csv") String format) {
        LocalDate day = parseDay(date);
        List<UserLog> logs = list(date, userId);

        List<String> headers = List.of("Data/Hora", "Utilizador", "Acção", "Mudanças");
        DateTimeFormatter timeFormat = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss").withZone(ZONE);

        List<List<String>> rows = logs.stream()
                .map(entry -> List.of(
                        timeFormat.format(entry.getCreatedAt()),
                        userLabel(entry),
                        actionText(entry),
                        changesText(entry)))
                .toList();

        String title = "Logs de Utilizadores — " + day.format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
        if (userId != null && !logs.isEmpty() && logs.get(0).getUserName() != null) {
            title += " — " + logs.get(0).getUserName();
        }
        byte[] body;
        MediaType contentType;
        String extension;

        switch (format.toLowerCase()) {
            case "excel" -> {
                body = exportService.toExcel("Logs " + day, headers, rows);
                contentType = MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
                extension = "xlsx";
            }
            case "word" -> {
                body = exportService.toWord(title, headers, rows);
                contentType = MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
                extension = "docx";
            }
            case "pdf" -> {
                body = logPdfService.generate(title, headers, rows);
                contentType = MediaType.APPLICATION_PDF;
                extension = "pdf";
            }
            default -> {
                body = exportService.toCsv(headers, rows);
                contentType = MediaType.parseMediaType("text/csv");
                extension = "csv";
            }
        }

        return ResponseEntity.ok()
                .contentType(contentType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"logs-" + day + "." + extension + "\"")
                .body(body);
    }

    private String userLabel(UserLog entry) {
        if (entry.getUserName() != null) {
            return entry.getUserName();
        }
        if (entry.getLoginCodeAttempted() != null) {
            return "Código tentado: " + entry.getLoginCodeAttempted();
        }
        return "-";
    }

    private String actionLabel(String action) {
        return switch (action) {
            case "LOGIN_SUCCESS" -> "Login";
            case "LOGIN_FAILED" -> "Login falhado";
            case "LOGOUT" -> "Saída";
            case "PASSWORD_CHANGED" -> "Palavra-passe trocada";
            case "PASSWORD_RESET" -> "Palavra-passe reposta";
            case "USER_CREATED" -> "Utilizador criado";
            case "USER_UPDATED" -> "Utilizador editado";
            case "USER_DELETED" -> "Utilizador removido";
            case "CONTENT_UPDATED" -> "Conteúdo actualizado";
            case "CONTENT_CREATED" -> "Conteúdo adicionado";
            case "CONTENT_DELETED" -> "Conteúdo removido";
            default -> action;
        };
    }

    /** Nas edições a coluna "Acção" diz o que foi editado; nos outros eventos, o tipo de acção. */
    private String actionText(UserLog entry) {
        return hasChange(entry) ? entry.getDescription() : actionLabel(entry.getAction());
    }

    private boolean hasChange(UserLog entry) {
        return entry.getChangeBefore() != null && entry.getChangeAfter() != null;
    }

    /**
     * Coluna "Mudanças": nas edições mostra o que estava antes e o que ficou, em duas linhas;
     * nos restantes eventos mostra a descrição.
     */
    private String changesText(UserLog entry) {
        if (!hasChange(entry)) {
            return entry.getDescription();
        }
        return "Histórico: " + entry.getChangeBefore() + "\n"
                + "Informação Actual: " + entry.getChangeAfter();
    }

    private LocalDate parseDay(String date) {
        if (date == null || date.isBlank()) {
            return LocalDate.now(ZONE);
        }
        return LocalDate.parse(date);
    }
}
