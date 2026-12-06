package com.ibtm.web.blocks;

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
@Table(name = "page_block_card")
@Getter
@Setter
public class PageBlockCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String text;

    @Column
    private String icon;

    @Column
    private String imageUrl;

    @Column(nullable = false)
    private Integer position;

    @ManyToOne
    @JoinColumn(name = "page_block_id")
    @JsonIgnore
    private PageBlock pageBlock;

    // Tradução em inglês (opcional) — se vazio, o site mostra o texto em português
    @Column
    private String titleEn;

    @Column(columnDefinition = "TEXT")
    private String textEn;
}
