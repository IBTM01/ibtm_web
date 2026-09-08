package com.ibtm.web.support;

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
    Um pedido de suporte enviado pelo formulário público
    (Support.jsx, página "/suporte") — cada envio cria uma linha
    nova, tal como as mensagens de contacto (ContactMessage), mas
    são coisas diferentes: isto tem campos próprios (empresa, tipo
    de pedido, ficheiro em anexo) e aparece na sua própria secção da
    Administração, "Pedidos de Suporte".
*/
@Entity
@Table(name = "support_request")
@Getter
@Setter
public class SupportRequest {

    public enum Status {
        PENDENTE,
        EM_PROGRESSO,
        CONCLUIDO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false)
    private String companyName;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String subject;

    // A que produto/sistema o pedido diz respeito — "T24",
    // "KUKURA" ou "OUTRO" por agora; a lista de opções vive só no
    // frontend (Support.jsx), o backend guarda o valor tal como vier.
    @Column(nullable = false)
    private String product;

    @Column(nullable = false)
    private String requestType;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    // Guarda o URL devolvido por /api/uploads — o ficheiro em si
    // segue o mesmo caminho de qualquer outro anexo do site (não
    // um endpoint próprio).
    @Column
    private String attachmentUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    @Column(nullable = false)
    private Instant createdAt;
}
