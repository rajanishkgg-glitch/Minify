package com.minify.repository;

import com.minify.model.ShortLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShortLinkRepository extends JpaRepository<ShortLink, String> {

    Optional<ShortLink> findByCode(String code);

    boolean existsByCode(String code);

    List<ShortLink> findByUserIdOrderByCreatedAtDesc(String userId);

    List<ShortLink> findAllByOrderByCreatedAtDesc();

    @Query("SELECT COUNT(s) FROM ShortLink s")
    long countTotalLinks();

    @Query("SELECT COALESCE(SUM(s.clicks), 0) FROM ShortLink s")
    long countTotalClicks();
}
