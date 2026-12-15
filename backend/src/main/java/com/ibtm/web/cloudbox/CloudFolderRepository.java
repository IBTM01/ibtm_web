package com.ibtm.web.cloudbox;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CloudFolderRepository extends JpaRepository<CloudFolder, UUID> {

    List<CloudFolder> findAllByOrderByNameAsc();
}
