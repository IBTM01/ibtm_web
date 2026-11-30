package com.ibtm.web.users;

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
