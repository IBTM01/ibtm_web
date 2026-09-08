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
    Um bloco de texto da secção "Quem Somos" — quantos a
    Administração quiser, nenhum limite fixo (antes eram só
    "paragraph1"/"paragraph2", campos fixos). "position" guarda a
    ordem em que aparecem no site.
*/
@Entity
@Table(name = "about_paragraph")
@Getter
@Setter
public class AboutParagraph {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String text;

    @Column(nullable = false)
    private Integer position;

    @ManyToOne
    @JoinColumn(name = "about_content_id")
    @JsonIgnore
    private AboutContent aboutContent;
}
