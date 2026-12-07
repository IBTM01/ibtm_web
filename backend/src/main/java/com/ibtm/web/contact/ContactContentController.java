package com.ibtm.web.contact;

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
@RequestMapping("/api/contact-content")
public class ContactContentController {

    private static final Long SINGLETON_ID = 1L;
    private static final String CONTENT_TYPE = "contact";

    private final ContactContentRepository repository;
    private final RevisionService revisionService;
    private final UserLogService userLogService;

    public ContactContentController(ContactContentRepository repository, RevisionService revisionService, UserLogService userLogService) {
        this.repository = repository;
        this.revisionService = revisionService;
        this.userLogService = userLogService;
    }

    @GetMapping
    public ContactContent get() {
        return repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
    }

    @PutMapping
    public ContactContent update(@Valid @RequestBody ContactContent incoming) {
        ContactContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        JsonNode before = userLogService.snapshotOf(existing);
        ContactContent saved = applyUpdate(existing, incoming);
        userLogService.logContentChange("Actualizou o conteúdo de «Contactos»", before, saved);
        return saved;
    }

    @PostMapping("/restore/{revisionId}")
    public ContactContent restore(@PathVariable Long revisionId) throws Exception {
        ContactContent existing = repository.findById(SINGLETON_ID).orElseGet(this::createDefault);
        revisionService.snapshot(CONTENT_TYPE, existing);
        ContactContent snapshot = revisionService.read(revisionId, ContactContent.class);
        JsonNode before = userLogService.snapshotOf(existing);
        ContactContent restored = applyUpdate(existing, snapshot);
        userLogService.logContentChange("Restaurou uma versão anterior de «Contactos»", before, restored);
        return restored;
    }

    private ContactContent applyUpdate(ContactContent existing, ContactContent incoming) {
        existing.setHeroEyebrow(incoming.getHeroEyebrow());
        existing.setHeroTitle(incoming.getHeroTitle());
        existing.setHeroSubtitle(incoming.getHeroSubtitle());
        existing.setInfoCardTitle(incoming.getInfoCardTitle());
        existing.setFormCardTitle(incoming.getFormCardTitle());
        existing.setHeroEyebrowEn(incoming.getHeroEyebrowEn());
        existing.setHeroTitleEn(incoming.getHeroTitleEn());
        existing.setHeroSubtitleEn(incoming.getHeroSubtitleEn());
        existing.setInfoCardTitleEn(incoming.getInfoCardTitleEn());
        existing.setFormCardTitleEn(incoming.getFormCardTitleEn());

        existing.getItems().clear();
        int position = 0;
        for (ContactInfoItem item : incoming.getItems()) {
            item.setId(null);
            item.setPosition(position++);
            item.setContactContent(existing);
            existing.getItems().add(item);
        }

        return repository.save(existing);
    }

    private ContactContent createDefault() {
        ContactContent content = new ContactContent();
        content.setId(SINGLETON_ID);
        content.setHeroEyebrow("Contactos");
        content.setHeroTitle("Entre em contacto connosco");
        content.setHeroSubtitle(
                "Vamos nos conectar e discutir como podemos trabalhar juntos para alcançar os seus objectivos.");
        content.setInfoCardTitle("Informações de Contacto");
        content.setFormCardTitle("Envie-nos uma mensagem");

        content.getItems().add(buildItem(content, 0, "map-pin", "Endereço",
                "Avenida Kenneth Kaunda, N.1202, Bairro da Sommershield, Maputo – Moçambique", null));
        content.getItems().add(buildItem(content, 1, "phone", "Telefone", "+258 82 5310 347", "tel:+258825310347"));
        content.getItems().add(buildItem(content, 2, "smartphone", "Telemóvel", "+258 82 0728 316", "tel:+258820728316"));
        content.getItems().add(buildItem(content, 3, "mail", "E-mail", "info@ibtm.co.mz", "mailto:info@ibtm.co.mz"));

        return repository.save(content);
    }

    private ContactInfoItem buildItem(ContactContent parent, int position, String icon, String label, String value, String href) {
        ContactInfoItem item = new ContactInfoItem();
        item.setContactContent(parent);
        item.setPosition(position);
        item.setIcon(icon);
        item.setLabel(label);
        item.setValue(value);
        item.setHref(href);
        return item;
    }
}
