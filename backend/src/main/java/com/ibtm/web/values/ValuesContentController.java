package com.ibtm.web.values;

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
@RequestMapping("/api/values")
public class ValuesContentController {

    private static final Long SINGLETON_ID = 1L;
    private static final String CONTENT_TYPE = "values";

    private final ValuesContentRepository repository;
    private final RevisionService revisionService;
    private final UserLogService userLogService;

    public ValuesContentController(ValuesContentRepository repository, RevisionService revisionService, UserLogService userLogService) {
        this.repository = repository;
        this.revisionService = revisionService;
        this.userLogService = userLogService;
    }

    @GetMapping
    public ValuesContent get() {
        return repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
    }

    @PutMapping
    public ValuesContent update(@Valid @RequestBody ValuesContent incoming) {
        ValuesContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        JsonNode before = userLogService.snapshotOf(existing);
        ValuesContent saved = applyUpdate(existing, incoming);
        userLogService.logContentChange("Actualizou o conteúdo de «Valores»", before, saved);
        return saved;
    }

    @PostMapping("/restore/{revisionId}")
    public ValuesContent restore(@PathVariable Long revisionId) throws Exception {
        ValuesContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        ValuesContent snapshot = revisionService.read(revisionId, ValuesContent.class);
        JsonNode before = userLogService.snapshotOf(existing);
        ValuesContent restored = applyUpdate(existing, snapshot);
        userLogService.logContentChange("Restaurou uma versão anterior de «Valores»", before, restored);
        return restored;
    }

    private ValuesContent applyUpdate(ValuesContent existing, ValuesContent incoming) {
        existing.setVisionText(incoming.getVisionText());
        existing.setMissionText(incoming.getMissionText());
        existing.setVisionTextEn(incoming.getVisionTextEn());
        existing.setMissionTextEn(incoming.getMissionTextEn());

        existing.getWords().clear();
        int position = 0;
        for (ValueWord word : incoming.getWords()) {
            word.setId(null);
            word.setPosition(position++);
            word.setValuesContent(existing);
            existing.getWords().add(word);
        }

        return repository.save(existing);
    }

    private ValuesContent createDefault() {
        ValuesContent content = new ValuesContent();
        content.setId(SINGLETON_ID);
        content.setVisionText(
                "Ser a referência em soluções tecnológicas para o sector financeiro em Moçambique e "
                        + "além, liderando pela inovação, excelência e compromisso com os resultados dos nossos "
                        + "clientes, aumentando a produtividade, segurança e eficiência.");
        content.setMissionText(
                "Fornecer soluções tecnológicas robustas e inovadoras e personalizadas para o sector "
                        + "financeiro, com foco na implementação e suporte ao T24, promovendo a eficiência, "
                        + "segurança e crescimento sustentável dos nossos clientes.");

        String[] defaultWords = { "Adaptabilidade", "Colaboração", "Comprometimento", "Excelência", "Inovação", "Profissionalismo" };
        for (int i = 0; i < defaultWords.length; i++) {
            ValueWord word = new ValueWord();
            word.setValuesContent(content);
            word.setPosition(i);
            word.setWord(defaultWords[i]);
            content.getWords().add(word);
        }

        return repository.save(content);
    }
}
