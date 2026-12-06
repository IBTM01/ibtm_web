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

    @Column
    private String icon;

    @Column
    private String imageUrl;

    @Column(nullable = false)
    private Integer position;

    @ManyToOne
    @JoinColumn(name = "about_content_id")
    @JsonIgnore
    private AboutContent aboutContent;

    // Tradução em inglês (opcional) — se vazio, o site mostra o texto em português
    @Column
    private String titleEn;

    @Column(columnDefinition = "TEXT")
    private String textEn;
}
