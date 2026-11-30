package com.ibtm.web.revisions;

import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;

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
