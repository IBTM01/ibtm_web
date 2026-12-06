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

@Entity
@Table(name = "page_block")
@Getter
@Setter
public class PageBlock {

    public enum Layout {
        SIMPLE,
        SPLIT_LEFT,
        SPLIT_RIGHT,
        CARDS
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

    @Column(nullable = false, columnDefinition = "TEXT")
    private String background;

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

    // Tradução em inglês (opcional) — se vazio, o site mostra o texto em português
    @Column
    private String eyebrowEn;

    @Column
    private String titleEn;

    @Column(columnDefinition = "TEXT")
    private String textEn;
}
