package com.ibtm.web.about;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/*
    Um cartão da secção "Visão Geral" — quantos a Administração
    quiser, nenhum limite fixo. "position" guarda a ordem em que
    aparecem no site.
*/
@Entity
@Table(name = "about_card")
@Getter
@Setter
public class AboutCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String text;

    // Nome do ícone (ex: "clock", "shield") — a lista de nomes
    // válidos vive só no frontend (config/aboutCardIcons.js), o
    // backend só guarda o texto tal como vier.
    @Column
    private String icon;

    // Se o utilizador carregar uma imagem para este cartão, o URL
    // fica aqui, e passa a mostrar-se em vez do ícone (ver
    // About.jsx no frontend).
    @Column
    private String imageUrl;

    @Column(nullable = false)
    private Integer position;

    // Não vai no JSON — evita voltar a serializar o "AboutContent" a
    // partir de cada cartão (que voltaria a serializar os cartões,
    // e assim sucessivamente, sem nunca parar).
    @ManyToOne
    @JoinColumn(name = "about_content_id")
    @JsonIgnore
    private AboutContent aboutContent;
}
