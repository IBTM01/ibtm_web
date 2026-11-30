package com.ibtm.web.settings;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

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
