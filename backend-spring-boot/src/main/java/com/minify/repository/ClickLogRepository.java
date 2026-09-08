package com.minify.repository;

import com.minify.model.ClickLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClickLogRepository extends JpaRepository<ClickLog, String> {

    List<ClickLog> findByShortLinkIdOrderByTimestampDesc(String shortLinkId);

    long countByShortLinkId(String shortLinkId);
}
