package com.ibtm.web.auth;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/*
    Uma sessão de login — criada quando alguém entra com sucesso
    (POST /api/auth/login), apagada ao sair (POST /api/auth/logout).
    O frontend guarda o "token" e manda-o em todos os pedidos à
    Administração, no cabeçalho "Authorization: Bearer <token>".
*/
@Entity
@Table(name = "login_session")
@Getter
@Setter
public class LoginSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String token;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Instant createdAt;
}
