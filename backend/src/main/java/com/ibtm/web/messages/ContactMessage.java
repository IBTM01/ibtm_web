package com.ibtm.web.messages;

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
    Uma mensagem enviada através do formulário de contacto do site
    (Contact.jsx). Cada envio cria uma linha nova — tal como a
    Galeria, não é um "conteúdo" único a editar, é uma lista real.

    "status" começa sempre em NOVA; a Administração passa para LIDA
    ao abrir, ou ARQUIVADA quando já não precisa de aparecer na
    lista principal.
*/
@Entity
@Table(name = "contact_message")
@Getter
@Setter
public class ContactMessage {

    public enum Status {
        NOVA,
        LIDA,
        ARQUIVADA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false)
    private String messageType;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    @Column(nullable = false)
    private Instant createdAt;
}
