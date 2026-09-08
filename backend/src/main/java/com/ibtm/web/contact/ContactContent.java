package com.ibtm.web.contact;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/*
    Conteúdo editável da secção "Contactos" (Contact.jsx) — mesmo
    padrão do "Sobre Nós": uma linha só (id = 1). Nota: isto é só o
    TEXTO da secção (cabeçalho + lista de contactos); as mensagens
    que os visitantes enviam através do formulário são outra coisa
    (ContactMessage, já ligado) — não se confundem.
*/
@Entity
@Table(name = "contact_content")
@Getter
@Setter
public class ContactContent {

    @Id
    private Long id;

    // --- cabeçalho (hero) ---

    @Column(nullable = false)
    private String heroEyebrow;

    @Column(nullable = false)
    private String heroTitle;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String heroSubtitle;

    // --- títulos dos dois cartões ---

    @Column(nullable = false)
    private String infoCardTitle;

    @Column(nullable = false)
    private String formCardTitle;

    // --- lista de contactos (endereço, telefone, etc.) ---

    @OneToMany(mappedBy = "contactContent", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<ContactInfoItem> items = new ArrayList<>();
}
