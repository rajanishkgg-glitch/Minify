package com.minify.repository;

import com.minify.entity.ShortUrl;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ShortUrlRepository extends JpaRepository<ShortUrl, Long> {

    Optional<ShortUrl> findByCode(String code);

    boolean existsByCode(String code);

    @Modifying
    @Query("UPDATE ShortUrl s SET s.clicks = s.clicks + 1 WHERE s.id = :id")
    void incrementClicks(@Param("id") Long id);
}
