package com.ibtm.web.cloudbox;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "cloud_file")
@Getter
@Setter
public class CloudFile {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String originalName;

    @Column(nullable = false)
    private String storedName;

    @Column
    private Long size;

    @Column
    private String mime;

    @Column(nullable = false)
    private boolean starred;

    @Column
    private UUID folderId;

    @Column
    private Instant createdAt;

    /** Preenchido quando o ficheiro está no lixo. */
    @Column
    private Instant deletedAt;
}
