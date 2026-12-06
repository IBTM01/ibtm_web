package com.ibtm.web.about;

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

@Entity
@Table(name = "about_content")
@Getter
@Setter
public class AboutContent {

    @Id
    private Long id;

    // "Quem Somos"

    @Column(nullable = false)
    private String eyebrow;

    @Column(nullable = false)
    private String title;

    @OneToMany(mappedBy = "aboutContent", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<AboutParagraph> paragraphs = new ArrayList<>();

    // "Visão Geral"

    @Column(nullable = false)
    private String overviewEyebrow;

    @Column(nullable = false)
    private String overviewTitle;

    @OneToMany(mappedBy = "aboutContent", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<AboutCard> cards = new ArrayList<>();

    // Tradução em inglês (opcional) — se vazio, o site mostra o texto em português
    @Column
    private String eyebrowEn;

    @Column
    private String titleEn;

    @Column
    private String overviewEyebrowEn;

    @Column
    private String overviewTitleEn;
}
