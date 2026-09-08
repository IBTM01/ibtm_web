package com.ibtm.web.revisions;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ContentRevisionRepository extends JpaRepository<ContentRevision, Long> {

    List<ContentRevision> findAllByContentTypeOrderByCreatedAtDesc(String contentType);
}
