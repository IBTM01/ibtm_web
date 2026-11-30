package com.ibtm.web.auth;

import java.time.Instant;

public record SessionSummary(
        Long id,
        String userFirstName,
        String userLastName,
        String userLoginCode,
        Instant createdAt,
        boolean isCurrent) {
}
