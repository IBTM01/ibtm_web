package com.ibtm.web.team;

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
@Table(name = "team_content")
@Getter
@Setter
public class TeamContent {

    @Id
    private Long id;

    @Column(nullable = false)
    private String eyebrow;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String intro;

    @OneToMany(mappedBy = "teamContent", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<TeamMember> members = new ArrayList<>();

    // Tradução em inglês (opcional) — se vazio, o site mostra o texto em português
    @Column
    private String eyebrowEn;

    @Column
    private String titleEn;

    @Column(columnDefinition = "TEXT")
    private String introEn;
}
