package com.ibtm.web.about;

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
@RequestMapping("/api/about")
public class AboutContentController {

    private static final Long SINGLETON_ID = 1L;
    private static final String CONTENT_TYPE = "about";

    private final AboutContentRepository repository;
    private final RevisionService revisionService;
    private final UserLogService userLogService;

    public AboutContentController(AboutContentRepository repository, RevisionService revisionService, UserLogService userLogService) {
        this.repository = repository;
        this.revisionService = revisionService;
        this.userLogService = userLogService;
    }

    @GetMapping
    public AboutContent get() {
        return repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
    }

    @PutMapping
    public AboutContent update(@Valid @RequestBody AboutContent incoming) {
        AboutContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        JsonNode before = userLogService.snapshotOf(existing);
        AboutContent saved = applyUpdate(existing, incoming);
        userLogService.logContentChange("Actualizou o conteúdo de «Sobre»", before, saved);
        return saved;
    }

    @PostMapping("/restore/{revisionId}")
    public AboutContent restore(@PathVariable Long revisionId) throws Exception {
        AboutContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        AboutContent snapshot = revisionService.read(revisionId, AboutContent.class);
        JsonNode before = userLogService.snapshotOf(existing);
        AboutContent restored = applyUpdate(existing, snapshot);
        userLogService.logContentChange("Restaurou uma versão anterior de «Sobre»", before, restored);
        return restored;
    }

    private AboutContent applyUpdate(AboutContent existing, AboutContent incoming) {
        existing.setEyebrow(incoming.getEyebrow());
        existing.setTitle(incoming.getTitle());
        existing.setEyebrowEn(incoming.getEyebrowEn());
        existing.setTitleEn(incoming.getTitleEn());
        existing.setOverviewEyebrow(incoming.getOverviewEyebrow());
        existing.setOverviewTitle(incoming.getOverviewTitle());
        existing.setOverviewEyebrowEn(incoming.getOverviewEyebrowEn());
        existing.setOverviewTitleEn(incoming.getOverviewTitleEn());

        existing.getParagraphs().clear();
        int pPosition = 0;
        for (AboutParagraph paragraph : incoming.getParagraphs()) {
            paragraph.setId(null);
            paragraph.setPosition(pPosition++);
            paragraph.setAboutContent(existing);
            existing.getParagraphs().add(paragraph);
        }

        existing.getCards().clear();
        int cPosition = 0;
        for (AboutCard card : incoming.getCards()) {
            card.setId(null);
            card.setPosition(cPosition++);
            card.setAboutContent(existing);
            existing.getCards().add(card);
        }

        return repository.save(existing);
    }

    private AboutContent createDefault() {
        AboutContent content = new AboutContent();
        content.setId(SINGLETON_ID);
        content.setEyebrow("Sobre a IBTM");
        content.setTitle("Quem Somos");

        content.getParagraphs().add(buildParagraph(content, 0,
                "A InfoBanking Tecnologia Moçambique (IBTM) é uma empresa de prestação de serviços de "
                        + "consultoria em Tecnologia da Informação e Comunicação no sector financeiro e bancário, "
                        + "uma solução robusta e reconhecida mundialmente pela sua excelência no segmento bancário."));
        content.getParagraphs().add(buildParagraph(content, 1,
                "O nosso compromisso é oferecer soluções personalizadas que atendam de forma eficaz às "
                        + "necessidades dos Bancos, Microbancos e Instituições de Crédito, garantindo Eficiência e "
                        + "Segurança em cada processo."));

        content.setOverviewEyebrow("Visão Geral");
        content.setOverviewTitle("Segurança e Eficiência");

        content.getCards().add(buildCard(content, 0, "clock", "Processamento em tempo real",
                "Processamento imediato de transacções e actualizações, o que é crucial para serviços financeiros, "
                        + "melhorando a experiência das instituições de crédito e a tomada de decisões."));
        content.getCards().add(buildCard(content, 1, "workflow", "Automação",
                "Automatização de tarefas repetitivas e fluxo de trabalho, minimizando a intervenção humana, o que "
                        + "leva a ganhos significativos de eficiência e redução de custos."));
        content.getCards().add(buildCard(content, 2, "landmark", "Sistema T24",
                "Operamos no sistema central bancário T24, um sistema que oferece uma solução abrangente e "
                        + "flexível que permite aos bancos serem mais eficientes, ágeis, seguros e centrados no cliente."));

        return repository.save(content);
    }

    private AboutParagraph buildParagraph(AboutContent parent, int position, String text) {
        AboutParagraph paragraph = new AboutParagraph();
        paragraph.setAboutContent(parent);
        paragraph.setPosition(position);
        paragraph.setText(text);
        return paragraph;
    }

    private AboutCard buildCard(AboutContent parent, int position, String icon, String title, String text) {
        AboutCard card = new AboutCard();
        card.setAboutContent(parent);
        card.setPosition(position);
        card.setIcon(icon);
        card.setTitle(title);
        card.setText(text);
        return card;
    }
}
