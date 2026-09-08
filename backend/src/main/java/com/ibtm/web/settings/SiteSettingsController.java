package com.ibtm.web.settings;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.ibtm.web.revisions.RevisionService;

@RestController
@RequestMapping("/api/settings")
public class SiteSettingsController {

    private static final Long SINGLETON_ID = 1L;
    private static final String CONTENT_TYPE = "settings";

    private final SiteSettingsRepository repository;
    private final RevisionService revisionService;

    public SiteSettingsController(SiteSettingsRepository repository, RevisionService revisionService) {
        this.repository = repository;
        this.revisionService = revisionService;
    }

    @GetMapping
    public SiteSettings get() {
        return repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
    }

    @PutMapping
    public SiteSettings update(@Valid @RequestBody SiteSettings incoming) {
        SiteSettings existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        existing.setHeroShowWave(incoming.isHeroShowWave());
        return repository.save(existing);
    }

    // Restaura só a opção da onda — nunca a contagem de visitas
    // (isso é um contador à parte, voltar atrás no tempo não faz
    // sentido para ele).
    @PostMapping("/restore/{revisionId}")
    public SiteSettings restore(@PathVariable Long revisionId) throws Exception {
        SiteSettings existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        SiteSettings snapshot = revisionService.read(revisionId, SiteSettings.class);
        existing.setHeroShowWave(snapshot.isHeroShowWave());
        return repository.save(existing);
    }

    // Chamado uma vez pela página principal do site público, a cada
    // carregamento — sem exigir sessão (ver excepção própria em
    // SecurityInterceptor). Só soma 1; não guarda nada sobre quem
    // visitou.
    @PostMapping("/track-visit")
    public void trackVisit() {
        SiteSettings existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        existing.setVisitCount(existing.getVisitCount() + 1);
        repository.save(existing);
    }

    private SiteSettings createDefault() {
        SiteSettings settings = new SiteSettings();
        settings.setId(SINGLETON_ID);
        // Mesmo estado que já tínhamos posto directamente no
        // Home.jsx — a onda desligada, só as partículas soltas.
        settings.setHeroShowWave(false);
        return repository.save(settings);
    }
}
