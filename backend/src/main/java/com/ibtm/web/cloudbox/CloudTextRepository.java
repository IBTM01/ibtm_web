package com.ibtm.web.cloudbox;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CloudTextRepository extends JpaRepository<CloudText, UUID> {

    @Query("select t from CloudText t where t.deletedAt is null and (lower(t.title) like :p or lower(t.content) like :p) order by t.createdAt desc")
    List<CloudText> findActive(@Param("p") String pattern);

    @Query("select t from CloudText t where t.deletedAt is not null and (lower(t.title) like :p or lower(t.content) like :p) order by t.createdAt desc")
    List<CloudText> findTrashed(@Param("p") String pattern);

    List<CloudText> findByDeletedAtIsNotNull();

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNotNull();
}
