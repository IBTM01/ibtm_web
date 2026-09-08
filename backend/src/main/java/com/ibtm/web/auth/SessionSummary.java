package com.ibtm.web.auth;

import java.time.Instant;

/*
    Uma sessão activa, já com o nome/código do utilizador a quem
    pertence — para a Administração (Definições -> Segurança) poder
    mostrar "quem está ligado" sem ter de ir buscar o utilizador à
    parte.
*/
public record SessionSummary(
        Long id,
        String userFirstName,
        String userLastName,
        String userLoginCode,
        Instant createdAt,
        boolean isCurrent) {
}
