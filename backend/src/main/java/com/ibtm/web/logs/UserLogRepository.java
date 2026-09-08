package com.ibtm.web.logs;

import java.time.Instant;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserLogRepository extends JpaRepository<UserLog, Long> {

    List<UserLog> findAllByCreatedAtBetweenOrderByCreatedAtDesc(Instant start, Instant end);

    List<UserLog> findAllByUserIdAndCreatedAtBetweenOrderByCreatedAtDesc(Long userId, Instant start, Instant end);
}
