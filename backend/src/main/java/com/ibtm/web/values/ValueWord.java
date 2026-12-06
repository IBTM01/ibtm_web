package com.ibtm.web.values;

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
@Table(name = "value_word")
@Getter
@Setter
public class ValueWord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String word;

    @Column(nullable = false)
    private Integer position;

    @ManyToOne
    @JoinColumn(name = "values_content_id")
    @JsonIgnore
    private ValuesContent valuesContent;

    // Tradução em inglês (opcional) — se vazio, o site mostra o texto em português
    @Column
    private String wordEn;
}
