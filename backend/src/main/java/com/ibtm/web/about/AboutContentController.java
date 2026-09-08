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

/*
    Endpoints da secção "Sobre Nós":
      GET  /api/about                    -> devolve o conteúdo actual
      PUT  /api/about                    -> grava as alterações
      POST /api/about/restore/{id}       -> volta a uma versão
                                             anterior (ver histórico
                                             em GET /api/revisions?type=about)

    Antes de qualquer PUT ou restauro substituir o conteúdo, guarda
    sempre uma "fotografia" do que estava lá, através do
    RevisionService — é o que dá para desfazer depois.

    Sem autenticação por agora (ainda não existe sessão de
    administrador). CORS fica tratado de forma central em
    config/CorsConfig.java, não aqui.
*/
@RestController
@RequestMapping("/api/about")
public class AboutContentController {

    private static final Long SINGLETON_ID = 1L;
    private static final String CONTENT_TYPE = "about";

    private final AboutContentRepository repository;
    private final RevisionService revisionService;

    public AboutContentController(AboutContentRepository repository, RevisionService revisionService) {
        this.repository = repository;
        this.revisionService = revisionService;
    }

    @GetMapping
    public AboutContent get() {
        return repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
    }

    @PutMapping
    public AboutContent update(@Valid @RequestBody AboutContent incoming) {
        AboutContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        return applyUpdate(existing, incoming);
    }

    @PostMapping("/restore/{revisionId}")
    public AboutContent restore(@PathVariable Long revisionId) throws Exception {
        AboutContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        AboutContent snapshot = revisionService.read(revisionId, AboutContent.class);
        return applyUpdate(existing, snapshot);
    }

    private AboutContent applyUpdate(AboutContent existing, AboutContent incoming) {
        existing.setEyebrow(incoming.getEyebrow());
        existing.setTitle(incoming.getTitle());
        existing.setOverviewEyebrow(incoming.getOverviewEyebrow());
        existing.setOverviewTitle(incoming.getOverviewTitle());

        // Substitui as duas listas por inteiro — o "orphanRemoval"
        // trata de apagar o que já não vier, o Hibernate insere o
        // que for novo (sem id).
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

    // O texto que já estava directamente no About.jsx — serve de
    // ponto de partida na primeira vez que a tabela é criada, para
    // o site nunca ficar com campos vazios antes de alguém editar
    // nada na Administração.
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
