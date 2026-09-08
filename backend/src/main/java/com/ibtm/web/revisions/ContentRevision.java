package com.ibtm.web.revisions;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/*
    Uma "fotografia" de uma secção de conteúdo, guardada mesmo antes
    de uma alteração ser gravada por cima — para dar para desfazer
    depois. "contentType" identifica a secção ("about", "values",
    "services", "team", "contact", "settings"); "snapshotJson" é o
    conteúdo inteiro dessa secção, tal como estava antes, em JSON.

    Não guarda quem fez a alteração nem o que mudou exactamente — só
    o suficiente para poder voltar atrás. Se um dia precisares de um
    registo mais detalhado (quem, quando, o quê), isso é o "log de
    utilizador" que vem a seguir, uma coisa diferente.
*/
@Entity
@Table(name = "content_revision")
@Getter
@Setter
public class ContentRevision {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String contentType;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String snapshotJson;

    @Column(nullable = false)
    private Instant createdAt;
}
