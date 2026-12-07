package com.ibtm.web.team;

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
@RequestMapping("/api/team")
public class TeamContentController {

    private static final Long SINGLETON_ID = 1L;
    private static final String CONTENT_TYPE = "team";

    private final TeamContentRepository repository;
    private final RevisionService revisionService;
    private final UserLogService userLogService;

    public TeamContentController(TeamContentRepository repository, RevisionService revisionService, UserLogService userLogService) {
        this.repository = repository;
        this.revisionService = revisionService;
        this.userLogService = userLogService;
    }

    @GetMapping
    public TeamContent get() {
        return repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
    }

    @PutMapping
    public TeamContent update(@Valid @RequestBody TeamContent incoming) {
        TeamContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        JsonNode before = userLogService.snapshotOf(existing);
        TeamContent saved = applyUpdate(existing, incoming);
        userLogService.logContentChange("Actualizou o conteúdo de «Equipa»", before, saved);
        return saved;
    }

    @PostMapping("/restore/{revisionId}")
    public TeamContent restore(@PathVariable Long revisionId) throws Exception {
        TeamContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        TeamContent snapshot = revisionService.read(revisionId, TeamContent.class);
        JsonNode before = userLogService.snapshotOf(existing);
        TeamContent restored = applyUpdate(existing, snapshot);
        userLogService.logContentChange("Restaurou uma versão anterior de «Equipa»", before, restored);
        return restored;
    }

    private TeamContent applyUpdate(TeamContent existing, TeamContent incoming) {
        existing.setEyebrow(incoming.getEyebrow());
        existing.setTitle(incoming.getTitle());
        existing.setIntro(incoming.getIntro());
        existing.setEyebrowEn(incoming.getEyebrowEn());
        existing.setTitleEn(incoming.getTitleEn());
        existing.setIntroEn(incoming.getIntroEn());

        existing.getMembers().clear();
        int position = 0;
        for (TeamMember member : incoming.getMembers()) {
            member.setId(null);
            member.setPosition(position++);
            member.setTeamContent(existing);
            existing.getMembers().add(member);
        }

        return repository.save(existing);
    }

    private TeamContent createDefault() {
        TeamContent content = new TeamContent();
        content.setId(SINGLETON_ID);
        content.setEyebrow("Nossa equipa, seu sucesso!");
        content.setTitle("Equipa da IBTM");
        content.setIntro(
                "A nossa equipa é composta por consultores seniores certificados e especialistas com "
                        + "mais de 10 anos de experiência em Temenos T24, analistas funcionais, desenvolvedores "
                        + "especializados e treinadores em sistemas bancários.");

        content.getMembers().add(buildMember(content, 0, "award", "Consultores Seniores Certificados",
                "Mais de 10 anos de experiência em Temenos T24, a garantir implementações sólidas e "
                        + "alinhadas às melhores práticas do sector bancário."));
        content.getMembers().add(buildMember(content, 1, "clipboard-list", "Analistas Funcionais",
                "Traduzem os requisitos do negócio em soluções técnicas precisas, para que cada processo "
                        + "bancário funcione como deve."));
        content.getMembers().add(buildMember(content, 2, "code", "Desenvolvedores Especializados",
                "Personalizam e integram o sistema T24 à medida da realidade de cada instituição financeira."));
        content.getMembers().add(buildMember(content, 3, "graduation-cap", "Treinadores em Sistemas Bancários",
                "Capacitam as equipas dos nossos clientes para uma utilização autónoma e eficiente das "
                        + "plataformas implementadas."));

        return repository.save(content);
    }

    private TeamMember buildMember(TeamContent parent, int position, String icon, String title, String text) {
        TeamMember member = new TeamMember();
        member.setTeamContent(parent);
        member.setPosition(position);
        member.setIcon(icon);
        member.setTitle(title);
        member.setText(text);
        return member;
    }
}
