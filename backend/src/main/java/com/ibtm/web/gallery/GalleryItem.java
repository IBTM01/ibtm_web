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

/*
    Um item da Galeria (uma foto ou um vídeo) — ao contrário do
    "Sobre Nós" (que é uma linha só, sempre a mesma), aqui cada
    envio da Administração cria uma linha nova. "type" separa as
    fotos dos vídeos (a Galeria pública mostra cada tipo no seu
    separador); "position" guarda a ordem de exibição.
*/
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
}
