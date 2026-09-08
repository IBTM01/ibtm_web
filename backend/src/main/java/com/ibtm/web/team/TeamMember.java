package com.ibtm.web.team;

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
    Um perfil da equipa — quantos a Administração quiser. Tal como
    os cartões do "Sobre Nós", pode ter um ícone OU uma foto/imagem
    (imageUrl tem prioridade sobre o ícone, se ambos vierem
    preenchidos — decisão tomada no frontend, aqui guardam-se os
    dois campos livremente).
*/
@Entity
@Table(name = "team_member")
@Getter
@Setter
public class TeamMember {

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
    @JoinColumn(name = "team_content_id")
    @JsonIgnore
    private TeamContent teamContent;
}
