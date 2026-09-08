package com.ibtm.web.blocks;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PageBlockRepository extends JpaRepository<PageBlock, Long> {

    List<PageBlock> findAllByOrderByPositionAsc();
}
