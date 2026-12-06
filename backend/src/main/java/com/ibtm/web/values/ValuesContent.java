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

    // Tradução em inglês (opcional) — se vazio, o site mostra o texto em português
    @Column(columnDefinition = "TEXT")
    private String visionTextEn;

    @Column(columnDefinition = "TEXT")
    private String missionTextEn;
}
