package com.ibtm.web.blocks;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/*
    Uma secção nova, criada pelo administrador — ao contrário das
    secções "fixas" do site (Sobre Nós, Valores, Serviços...), estas
    não têm um componente próprio no código; o "DynamicBlocks.jsx"
    no frontend é que sabe desenhar qualquer uma delas, consoante o
    "layout" escolhido.

    "position" guarda a ordem de exibição — é isto que o arrastar-e-
    largar da Administração vai mudando.
*/
@Entity
@Table(name = "page_block")
@Getter
@Setter
public class PageBlock {

    public enum Layout {
        SIMPLE, // só texto, centrado
        SPLIT_LEFT, // media à esquerda, texto à direita
        SPLIT_RIGHT, // texto à esquerda, media à direita
        CARDS // texto + grelha de cartões por baixo
    }

    public enum MediaType {
        NONE,
        IMAGE,
        VIDEO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Layout layout;

    // Um valor CSS válido para "background" — cor sólida (hex, com
    // ou sem transparência) ou gradiente (ex:
    // "linear-gradient(135deg, #052e5e, #1f7fbf)"). Escolhido livre
    // na Administração através de um selector de cor a sério — já
    // não é uma lista fixa de 3 opções.
    @Column(nullable = false, columnDefinition = "TEXT")
    private String background;

    // Se o fundo escolhido for escuro, a Administração liga isto
    // para o texto ficar claro (branco) em vez de escuro.
    @Column(nullable = false)
    private boolean lightText;

    @Column(nullable = false)
    private String eyebrow;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String text;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MediaType mediaType;

    @Column
    private String mediaUrl;

    @Column(nullable = false)
    private Integer position;

    @OneToMany(mappedBy = "pageBlock", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<PageBlockCard> cards = new ArrayList<>();
}
