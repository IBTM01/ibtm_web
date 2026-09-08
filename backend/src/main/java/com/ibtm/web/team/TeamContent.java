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

/*
    Conteúdo editável da secção "Nossa Equipa" (Team.jsx) — mesmo
    padrão do "Sobre Nós": uma linha só (id = 1), com uma lista
    dinâmica de perfis da equipa.
*/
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
}
