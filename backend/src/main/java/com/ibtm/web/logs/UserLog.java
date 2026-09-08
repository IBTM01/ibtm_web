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

/*
    Um registo de actividade — login (com sucesso ou falhado),
    logout, troca de palavra-passe, e gestão de utilizadores (criar,
    editar, remover, repor palavra-passe). Não é o histórico de
    conteúdo (isso é o ContentRevision, outra coisa).

    "userId"/"userName" ficam preenchidos quando se sabe quem foi —
    num login falhado muitas vezes não há utilizador nenhum
    identificado (código errado), por isso ficam a null e
    "loginCodeAttempted" guarda o que a pessoa escreveu.

    "userName" fica guardado tal como era no momento (não uma
    referência viva ao utilizador) — para o registo continuar a
    fazer sentido mesmo que essa pessoa seja removida mais tarde.
*/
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

    @Column(nullable = false)
    private Instant createdAt;
}
