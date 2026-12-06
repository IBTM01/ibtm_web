package com.ibtm.web.gallery;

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

@Entity
@Table(name = "gallery_item")
@Getter
@Setter
public class GalleryItem {

    public enum Type {
        PHOTO,
        VIDEO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Type type;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String mediaUrl;

    @Column(nullable = false)
    private Integer position;

    // Tradução em inglês (opcional) — se vazio, o site mostra o texto em português
    @Column
    private String titleEn;

    @Column(columnDefinition = "TEXT")
    private String descriptionEn;
}
