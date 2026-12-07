package com.ibtm.web.services;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.ibtm.web.revisions.RevisionService;
import com.fasterxml.jackson.databind.JsonNode;
import com.ibtm.web.logs.UserLogService;

@RestController
@RequestMapping("/api/services")
public class ServicesContentController {

    private static final Long SINGLETON_ID = 1L;
    private static final String CONTENT_TYPE = "services";

    private final ServicesContentRepository repository;
    private final RevisionService revisionService;
    private final UserLogService userLogService;

    public ServicesContentController(ServicesContentRepository repository, RevisionService revisionService, UserLogService userLogService) {
        this.repository = repository;
        this.revisionService = revisionService;
        this.userLogService = userLogService;
    }

    @GetMapping
    public ServicesContent get() {
        return repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
    }

    @PutMapping
    public ServicesContent update(@Valid @RequestBody ServicesContent incoming) {
        ServicesContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        JsonNode before = userLogService.snapshotOf(existing);
        ServicesContent saved = applyUpdate(existing, incoming);
        userLogService.logContentChange("Actualizou o conteúdo de «Serviços»", before, saved);
        return saved;
    }

    @PostMapping("/restore/{revisionId}")
    public ServicesContent restore(@PathVariable Long revisionId) throws Exception {
        ServicesContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        ServicesContent snapshot = revisionService.read(revisionId, ServicesContent.class);
        JsonNode before = userLogService.snapshotOf(existing);
        ServicesContent restored = applyUpdate(existing, snapshot);
        userLogService.logContentChange("Restaurou uma versão anterior de «Serviços»", before, restored);
        return restored;
    }

    private ServicesContent applyUpdate(ServicesContent existing, ServicesContent incoming) {
        existing.setEyebrow(incoming.getEyebrow());
        existing.setTitle(incoming.getTitle());
        existing.setEyebrowEn(incoming.getEyebrowEn());
        existing.setTitleEn(incoming.getTitleEn());

        existing.getItems().clear();
        int position = 0;
        for (ServiceItem item : incoming.getItems()) {
            item.setId(null);
            item.setPosition(position++);
            item.setServicesContent(existing);
            existing.getItems().add(item);
        }

        return repository.save(existing);
    }

    private ServicesContent createDefault() {
        ServicesContent content = new ServicesContent();
        content.setId(SINGLETON_ID);
        content.setEyebrow("O que fazemos");
        content.setTitle("Nossos Serviços");

        String[][] defaults = {
                { "users", "Integração de soluções centradas ao cliente" },
                { "monitor-cog", "Suporte na aplicação" },
                { "database", "Gestão da base de dados" },
                { "headset", "Helpdesk" },
                { "shield", "Maior eficiência e segurança nas operações" },
                { "workflow", "Digitalização e Automação de processos financeiros" },
                { "landmark", "Implementação do Sistema T24" },
                { "network", "Integração entre sistemas" },
                { "calendar-check", "Close of the Business (COB)" },
                { "wrench", "Manutenção Preventiva/Correctiva" },
        };

        for (int i = 0; i < defaults.length; i++) {
            ServiceItem item = new ServiceItem();
            item.setServicesContent(content);
            item.setPosition(i);
            item.setIcon(defaults[i][0]);
            item.setLabel(defaults[i][1]);
            content.getItems().add(item);
        }

        return repository.save(content);
    }
}
