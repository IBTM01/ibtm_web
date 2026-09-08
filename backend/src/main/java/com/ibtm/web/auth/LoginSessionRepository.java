package com.ibtm.web.auth;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface LoginSessionRepository extends JpaRepository<LoginSession, Long> {

    Optional<LoginSession> findByToken(String token);

    void deleteByToken(String token);

    List<LoginSession> findAllByOrderByCreatedAtDesc();
}
