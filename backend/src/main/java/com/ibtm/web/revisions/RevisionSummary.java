package com.ibtm.web.revisions;

import java.time.Instant;

public record RevisionSummary(Long id, Instant createdAt) {

    public static RevisionSummary from(ContentRevision revision) {
        return new RevisionSummary(revision.getId(), revision.getCreatedAt());
    }
}
