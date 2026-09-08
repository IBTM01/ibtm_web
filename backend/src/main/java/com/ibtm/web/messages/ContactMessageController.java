package com.ibtm.web.messages;

import java.time.Instant;
import java.time.format.DateTimeFormatter;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.ibtm.web.export.ExportService;
import com.ibtm.web.notifications.EmailService;

/*
    Endpoints das mensagens de contacto:
      POST   /api/contact-messages              -> o formulário do
                                                     site (público)
                                                     usa este, sem
                                                     autenticação
      GET    /api/contact-messages               -> a Administração
                                                     lista tudo
      PATCH  /api/contact-messages/{id}/status    -> marcar como
                                                     Lida/Arquivada/Nova
      DELETE /api/contact-messages/{id}           -> apagar

    "status" e "createdAt" são sempre definidos pelo servidor no
    POST — o que vier do cliente nesses dois campos é ignorado, para
    ninguém conseguir criar uma mensagem já "Lida" ou com data falsa.

    Ao criar, avisa a equipa por e-mail e confirma ao remetente —
    ver EmailService (nunca impede a mensagem de ser guardada, mesmo
    que o envio falhe).
*/
@RestController
@RequestMapping("/api/contact-messages")
public class ContactMessageController {

    private final ContactMessageRepository repository;
    private final EmailService emailService;
    private final ExportService exportService;

    public ContactMessageController(ContactMessageRepository repository, EmailService emailService, ExportService exportService) {
        this.repository = repository;
        this.emailService = emailService;
        this.exportService = exportService;
    }

    @PostMapping
    public ContactMessage create(@Valid @RequestBody ContactMessage incoming) {
        incoming.setId(null);
        incoming.setStatus(ContactMessage.Status.NOVA);
        incoming.setCreatedAt(Instant.now());
        ContactMessage saved = repository.save(incoming);

        emailService.notifyTeam(
                "Nova mensagem de contacto: " + saved.getSubject(),
                "De: " + saved.getName() + " (" + saved.getEmail() + ")\n\n" + saved.getMessage());

        emailService.confirmToSender(
                saved.getEmail(),
                "Recebemos a tua mensagem — IBTM",
                "Olá " + saved.getName() + ",\n\nRecebemos a tua mensagem sobre \"" + saved.getSubject()
                        + "\" e vamos responder o mais brevemente possível.\n\nEquipa IBTM");

        return saved;
    }

    @GetMapping
    public List<ContactMessage> list() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ContactMessage> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return repository.findById(id)
                .map(existing -> {
                    existing.setStatus(ContactMessage.Status.valueOf(body.get("status")));
                    return ResponseEntity.ok(repository.save(existing));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    // Exporta a lista toda (não só a página/filtro que a
    // Administração está a ver de momento) — "formato" aceita
    // "csv", "excel", "word" ou "pdf".
    @GetMapping("/export")
    public ResponseEntity<byte[]> export(@RequestParam(defaultValue = "csv") String format) {
        List<String> headers = List.of("Nome", "E-mail", "Assunto", "Tipo", "Mensagem", "Estado", "Data");
        DateTimeFormatter dateFormat = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm").withZone(ZoneId.of("Africa/Maputo"));

        List<List<String>> rows = repository.findAllByOrderByCreatedAtDesc().stream()
                .map(message -> List.of(
                        message.getName(),
                        message.getEmail(),
                        message.getSubject(),
                        message.getMessageType(),
                        message.getMessage(),
                        message.getStatus().name(),
                        dateFormat.format(message.getCreatedAt())))
                .toList();

        return buildExportResponse(format, "mensagens-de-contacto", "Mensagens de Contacto", headers, rows);
    }

    private ResponseEntity<byte[]> buildExportResponse(String format, String fileBaseName, String title, List<String> headers, List<List<String>> rows) {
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
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileBaseName + "." + extension + "\"")
                .body(body);
    }
}
