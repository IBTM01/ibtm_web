package com.ibtm.web.revisions;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/*
    GET /api/revisions?type=about  -> lista o histórico dessa secção
    (id + data, sem o conteúdo completo — isso só é lido no
    momento de restaurar, dentro do controller de cada secção,
    porque só ele sabe reconstruir tudo correctamente, incluindo
    listas de cartões/parágrafos/etc.)

    "type" aceita: about, values, services, team, contact, settings.
*/
@RestController
@RequestMapping("/api/revisions")
public class RevisionController {

    private final RevisionService revisionService;

    public RevisionController(RevisionService revisionService) {
        this.revisionService = revisionService;
    }

    @GetMapping
    public List<RevisionSummary> list(@RequestParam String type) {
        return revisionService.list(type).stream()
                .map(RevisionSummary::from)
                .collect(Collectors.toList());
    }
}
