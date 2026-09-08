package com.ibtm.web.support;

import java.time.Instant;
import java.time.format.DateTimeFormatter;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpHeaders;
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
    Endpoints dos pedidos de suporte — mesmo formato das mensagens
    de contacto:
      POST   /api/support-requests              -> formulário público
      GET    /api/support-requests               -> Administração lista tudo
      PATCH  /api/support-requests/{id}/status    -> Nova/Lida/Arquivada
      DELETE /api/support-requests/{id}           -> apagar

    "status" e "createdAt" são sempre definidos pelo servidor no
    POST, nunca aceites do cliente.

    Ao criar, avisa a equipa por e-mail e confirma ao remetente —
    ver EmailService.
*/
@RestController
@RequestMapping("/api/support-requests")
public class SupportRequestController {

    private final SupportRequestRepository repository;
    private final EmailService emailService;
    private final ExportService exportService;

    public SupportRequestController(SupportRequestRepository repository, EmailService emailService, ExportService exportService) {
        this.repository = repository;
        this.emailService = emailService;
        this.exportService = exportService;
    }

    @PostMapping
    public SupportRequest create(@Valid @RequestBody SupportRequest incoming) {
        incoming.setId(null);
        incoming.setStatus(SupportRequest.Status.PENDENTE);
        incoming.setCreatedAt(Instant.now());
        SupportRequest saved = repository.save(incoming);

        emailService.notifyTeam(
                "Novo pedido de suporte (" + saved.getProduct() + "): " + saved.getSubject(),
                "De: " + saved.getFirstName() + " " + saved.getLastName() + " (" + saved.getEmail() + ")\n"
                        + "Empresa: " + saved.getCompanyName() + "\n\n" + saved.getMessage());

        emailService.confirmToSender(
                saved.getEmail(),
                "Recebemos o teu pedido de suporte — IBTM",
                "Olá " + saved.getFirstName() + ",\n\nRecebemos o teu pedido de suporte sobre \"" + saved.getSubject()
                        + "\" e vamos entrar em contacto o mais brevemente possível.\n\nEquipa IBTM");

        return saved;
    }

    @GetMapping
    public List<SupportRequest> list() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<SupportRequest> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return repository.findById(id)
                .map(existing -> {
                    existing.setStatus(SupportRequest.Status.valueOf(body.get("status")));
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
        return ResponseEntity.noContent().build();
    }

    // Exporta a lista toda — "formato" aceita "csv", "excel", "word"
    // ou "pdf".
    @GetMapping("/export")
    public ResponseEntity<byte[]> export(@RequestParam(defaultValue = "csv") String format) {
        List<String> headers = List.of(
                "Nome", "E-mail", "Empresa", "Sistema", "Assunto", "Tipo", "Mensagem", "Estado", "Data");
        DateTimeFormatter dateFormat = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm").withZone(ZoneId.of("Africa/Maputo"));

        List<List<String>> rows = repository.findAllByOrderByCreatedAtDesc().stream()
                .map(request -> List.of(
                        request.getFirstName() + " " + request.getLastName(),
                        request.getEmail(),
                        request.getCompanyName(),
                        request.getProduct(),
                        request.getSubject(),
                        request.getRequestType(),
                        request.getMessage(),
                        request.getStatus().name(),
                        dateFormat.format(request.getCreatedAt())))
                .toList();

        return buildExportResponse(format, "pedidos-de-suporte", "Pedidos de Suporte", headers, rows);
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
