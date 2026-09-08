package com.ibtm.web.users;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByLoginCode(String loginCode);

    List<User> findAllByOrderByCreatedAtAsc();
}
