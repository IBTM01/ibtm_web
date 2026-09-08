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

/*
    Conteúdo editável da secção "Sobre Nós" (About.jsx) — só uma
    linha existe sempre (id = 1), à semelhança de uma tabela de
    "definições". A Administração lê e grava esta única linha; o
    site público só lê.

    Dividido em duas partes, tal como aparece no site (e agora
    também na Administração, em duas abas):
      - "Quem Somos"   -> eyebrow, title, paragraphs (lista)
      - "Visão Geral"  -> overviewEyebrow, overviewTitle, cards (lista)

    Tanto "paragraphs" como "cards" são listas (AboutParagraph e
    AboutCard) — não campos fixos — dá para adicionar ou remover
    quantos quiser pela Administração, sem precisar de mexer no
    código nem na base de dados à mão.
*/
@Entity
@Table(name = "about_content")
@Getter
@Setter
public class AboutContent {

    @Id
    private Long id;

    // --- "Quem Somos" ---

    @Column(nullable = false)
    private String eyebrow;

    @Column(nullable = false)
    private String title;

    @OneToMany(mappedBy = "aboutContent", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<AboutParagraph> paragraphs = new ArrayList<>();

    // --- "Visão Geral" ---

    @Column(nullable = false)
    private String overviewEyebrow;

    @Column(nullable = false)
    private String overviewTitle;

    @OneToMany(mappedBy = "aboutContent", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<AboutCard> cards = new ArrayList<>();
}
