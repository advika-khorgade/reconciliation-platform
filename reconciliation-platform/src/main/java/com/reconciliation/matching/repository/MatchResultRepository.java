package com.reconciliation.matching.repository;

import com.reconciliation.common.enums.MatchType;
import com.reconciliation.matching.entity.MatchResult;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MatchResultRepository extends JpaRepository<MatchResult, Long> {

    List<MatchResult> findByMatchType(MatchType matchType);
    long countByMatchType(MatchType matchType);
    boolean existsByTransaction1IdAndTransaction2Id(Long t1, Long t2);
    Page<MatchResult> findAll(Pageable pageable);
    Page<MatchResult> findByMatchType(MatchType matchType, Pageable pageable);
}
