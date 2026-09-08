package com.ibtm.web.revisions;

import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;

/*
    Ponto único para guardar e ler "fotografias" de conteúdo — cada
    controller (Sobre Nós, Valores, Serviços, Equipa, Contactos,
    Definições) chama "snapshot" mesmo antes de gravar por cima do
    que já existia, e usa "restore" para voltar a uma versão
    anterior.

    Só guarda as últimas 20 versões de cada secção — o suficiente
    para desfazer um engano recente, sem a tabela crescer para
    sempre.
*/
@Service
public class RevisionService {

    private static final int MAX_REVISIONS_PER_TYPE = 20;

    private final ContentRevisionRepository repository;
    private final ObjectMapper objectMapper;

    public RevisionService(ContentRevisionRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    public void snapshot(String contentType, Object currentState) {
        try {
            ContentRevision revision = new ContentRevision();
            revision.setContentType(contentType);
            revision.setSnapshotJson(objectMapper.writeValueAsString(currentState));
            revision.setCreatedAt(Instant.now());
            repository.save(revision);

            pruneOldRevisions(contentType);
        } catch (Exception e) {
            // Nunca deve impedir a alteração de ser gravada só
            // porque a fotografia falhou — na pior das hipóteses,
            // essa versão em concreto fica sem histórico.
        }
    }

    public List<ContentRevision> list(String contentType) {
        return repository.findAllByContentTypeOrderByCreatedAtDesc(contentType);
    }

    public <T> T read(Long revisionId, Class<T> targetType) throws Exception {
        ContentRevision revision = repository.findById(revisionId)
                .orElseThrow(() -> new IllegalArgumentException("Versão não encontrada"));
        return objectMapper.readValue(revision.getSnapshotJson(), targetType);
    }

    private void pruneOldRevisions(String contentType) {
        List<ContentRevision> all = repository.findAllByContentTypeOrderByCreatedAtDesc(contentType);
        if (all.size() > MAX_REVISIONS_PER_TYPE) {
            all.subList(MAX_REVISIONS_PER_TYPE, all.size()).forEach(repository::delete);
        }
    }
}
