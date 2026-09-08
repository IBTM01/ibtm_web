package com.ibtm.web.contact;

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
@Table(name = "contact_info_item")
@Getter
@Setter
public class ContactInfoItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String icon;

    @Column(nullable = false)
    private String label;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String value;

    // Opcional — só faz sentido para telefone/e-mail (ex:
    // "tel:+258...", "mailto:..."). Em branco para o endereço.
    @Column
    private String href;

    @Column(nullable = false)
    private Integer position;

    @ManyToOne
    @JoinColumn(name = "contact_content_id")
    @JsonIgnore
    private ContactContent contactContent;
}
