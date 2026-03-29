package com.reconciliation.rules.repository;

import com.reconciliation.rules.entity.ReconciliationRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RuleRepository extends JpaRepository<ReconciliationRule, Long> {
    Optional<ReconciliationRule> findByProfileNameIgnoreCase(String profileName);
}
