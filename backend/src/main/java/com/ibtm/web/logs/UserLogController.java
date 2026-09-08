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

/*
    GET /api/user-logs?date=2026-09-07&userId=3   -> lista os
        registos desse dia (só desse dia — nunca uma mistura de
        vários dias). "date" por omissão é hoje; "userId" é opcional
        (sem ele, mostra todos os utilizadores misturados nesse dia).

    GET /api/user-logs/export?date=...&userId=...&format=...
        -> exporta a mesma lista, nos 4 formatos habituais.

    Protegido por SecurityInterceptor como qualquer outro "/api/**"
    sem regra própria — exige sessão para tudo (por não ser GET
    "conteúdo público").
*/
@RestController
@RequestMapping("/api/user-logs")
public class UserLogController {

    private static final ZoneId ZONE = ZoneId.of("Africa/Maputo");

    private final UserLogRepository repository;
    private final ExportService exportService;

    public UserLogController(UserLogRepository repository, ExportService exportService) {
        this.repository = repository;
        this.exportService = exportService;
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

        List<String> headers = List.of("Data/Hora", "Utilizador", "Código tentado", "Acção", "Descrição");
        DateTimeFormatter timeFormat = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss").withZone(ZONE);

        List<List<String>> rows = logs.stream()
                .map(entry -> List.of(
                        timeFormat.format(entry.getCreatedAt()),
                        entry.getUserName() != null ? entry.getUserName() : "-",
                        entry.getLoginCodeAttempted() != null ? entry.getLoginCodeAttempted() : "-",
                        entry.getAction(),
                        entry.getDescription()))
                .toList();

        String title = "Logs de Utilizador - " + day;
        byte[] body;
        MediaType contentType;
        String extension;

        switch (format.toLowerCase()) {
            case "excel" -> {
                body = exportService.toExcel(title, headers, rows);
                contentType = MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
                extension = "xlsx";
            }
            case "word" -> {
                body = exportService.toWord(title, headers, rows);
                contentType = MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
                extension = "docx";
            }
            case "pdf" -> {
                body = exportService.toPdf(title, headers, rows);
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

    private LocalDate parseDay(String date) {
        if (date == null || date.isBlank()) {
            return LocalDate.now(ZONE);
        }
        return LocalDate.parse(date);
    }
}
