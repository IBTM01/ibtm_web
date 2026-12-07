package com.ibtm.web.files;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface FileItemRepository extends JpaRepository<FileItem, Long> {

    List<FileItem> findAllByOrderByPositionAscIdDesc();
}
