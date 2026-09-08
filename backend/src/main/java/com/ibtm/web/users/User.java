package com.ibtm.web.users;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/*
    Um utilizador do sistema (quem consegue entrar na
    Administração) — nada a ver com os "membros da equipa" que
    aparecem no site público (Nossa Equipa), que são só conteúdo.

    "loginCode" é gerado automaticamente ao criar (IBTM01, IBTM02,
    ...) — é o "utilizador" que a pessoa usa para entrar, já que não
    guardamos e-mails aqui. A palavra-passe começa sempre em
    "123456" (nunca guardada em texto simples — ver PasswordUtil) e
    "mustChangePassword" força a troca no primeiro login.

    "accessLevel" é o nível de permissão (ADMIN vê e mexe em tudo;
    EDITOR só em Conteúdo, Mensagens e Pedidos de Suporte — nunca em
    Utilizadores nem Definições) — não confundir com "role", que é
    só o cargo da pessoa na empresa, sem efeito nenhum no acesso.
*/
@Entity
@Table(name = "app_user")
@Getter
@Setter
public class User {

    public enum AccessLevel {
        ADMIN,
        EDITOR
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    // O cargo/função — texto livre (ex: "Técnico Programador Júnior
    // em T24"), não uma lista fixa. O frontend sugere valores já
    // usados por outros utilizadores, mas nunca obriga a escolher
    // de uma lista fechada.
    @Column(nullable = false)
    private String role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AccessLevel accessLevel;

    @Column(nullable = false, unique = true)
    private String loginCode;

    @Column(nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private boolean mustChangePassword;

    @Column(nullable = false)
    private Instant createdAt;
}
