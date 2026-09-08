package com.ibtm.web.values;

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
    Conteúdo editável da secção "Valores" (Values.jsx) — mesmo
    padrão do "Sobre Nós": uma linha só (id = 1), com uma lista
    dinâmica de palavras (a faixa em movimento no site).
*/
@Entity
@Table(name = "values_content")
@Getter
@Setter
public class ValuesContent {

    @Id
    private Long id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String visionText;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String missionText;

    @OneToMany(mappedBy = "valuesContent", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<ValueWord> words = new ArrayList<>();
}
