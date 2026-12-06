package com.ibtm.web.services;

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
@Table(name = "service_item")
@Getter
@Setter
public class ServiceItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String label;

    @Column
    private String icon;

    @Column(nullable = false)
    private Integer position;

    @ManyToOne
    @JoinColumn(name = "services_content_id")
    @JsonIgnore
    private ServicesContent servicesContent;

    // Tradução em inglês (opcional) — se vazio, o site mostra o texto em português
    @Column
    private String labelEn;
}
