package com.ibtm.web.logs;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "user_log")
@Getter
@Setter
public class UserLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column
    private Long userId;

    @Column
    private String userName;

    @Column
    private String loginCodeAttempted;

    @Column(nullable = false)
    private String action;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    // Para edições de conteúdo: o que estava antes e o que ficou (só os campos que mudaram)
    @Column(columnDefinition = "TEXT")
    private String changeBefore;

    @Column(columnDefinition = "TEXT")
    private String changeAfter;

    @Column(nullable = false)
    private Instant createdAt;
}
