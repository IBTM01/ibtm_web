package com.ibtm.web.services;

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
    Conteúdo editável da secção "Serviços" (Services.jsx) — mesmo
    padrão do "Sobre Nós": uma linha só (id = 1), com uma lista
    dinâmica dos serviços (cada um com ícone + rótulo curto).
*/
@Entity
@Table(name = "services_content")
@Getter
@Setter
public class ServicesContent {

    @Id
    private Long id;

    @Column(nullable = false)
    private String eyebrow;

    @Column(nullable = false)
    private String title;

    @OneToMany(mappedBy = "servicesContent", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<ServiceItem> items = new ArrayList<>();
}
