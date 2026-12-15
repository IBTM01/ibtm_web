package com.ibtm.web.cloudbox;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CloudFileRepository extends JpaRepository<CloudFile, UUID> {

    @Query("select f from CloudFile f where f.deletedAt is null and lower(f.originalName) like :p order by f.createdAt desc")
    List<CloudFile> findActive(@Param("p") String pattern);

    @Query("select f from CloudFile f where f.deletedAt is not null and lower(f.originalName) like :p order by f.createdAt desc")
    List<CloudFile> findTrashed(@Param("p") String pattern);

    List<CloudFile> findByFolderId(UUID folderId);

    List<CloudFile> findByDeletedAtIsNotNull();

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNotNull();

    @Query("select coalesce(sum(f.size), 0L) from CloudFile f")
    Long totalSize();

    @Query("select f.mime, coalesce(sum(f.size), 0L) from CloudFile f group by f.mime")
    List<Object[]> sizeByMime();
}
