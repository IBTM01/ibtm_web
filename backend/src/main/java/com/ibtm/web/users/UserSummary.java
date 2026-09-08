package com.ibtm.web.users;

/*
    Versão seguro do "User" para devolver ao frontend — nunca inclui
    "passwordHash". Usado tanto pelo UserController (lista de
    utilizadores) como pelo AuthController (quem entrou/quem sou eu).
*/
public record UserSummary(
        Long id,
        String firstName,
        String lastName,
        String role,
        String accessLevel,
        String loginCode,
        boolean mustChangePassword) {

    public static UserSummary from(User user) {
        return new UserSummary(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getRole(),
                user.getAccessLevel().name(),
                user.getLoginCode(),
                user.isMustChangePassword());
    }
}
