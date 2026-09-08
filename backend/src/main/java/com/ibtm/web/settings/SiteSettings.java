package com.ibtm.web.settings;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/*
    Definições gerais do site — uma linha só (id = 1), tal como o
    "Sobre Nós". Tem a opção da onda do hero ("Aparência" na
    Administração) e a contagem de visitas ao site (incrementada a
    cada carregamento da página principal, ver
    SiteSettingsController.trackVisit) — usada na Visão Geral.
*/
@Entity
@Table(name = "site_settings")
@Getter
@Setter
public class SiteSettings {

    @Id
    private Long id;

    @Column(nullable = false)
    private boolean heroShowWave;

    @Column(nullable = false)
    private long visitCount;
}
