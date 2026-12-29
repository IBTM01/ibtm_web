package com.ibtm.web.auth;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface LoginSessionRepository extends JpaRepository<LoginSession, Long> {

    Optional<LoginSession> findByToken(String token);

    @Transactional
    void deleteByToken(String token);

    @Transactional
    void deleteByUserId(Long userId);

    @Transactional
    @Modifying
    @Query("update LoginSession s set s.lastActivityAt = :now where s.id = :id")
    void touch(@Param("id") Long id, @Param("now") Instant now);

    List<LoginSession> findAllByOrderByCreatedAtDesc();
}
