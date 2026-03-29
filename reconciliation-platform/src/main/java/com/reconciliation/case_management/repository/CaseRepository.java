package com.reconciliation.case_management.repository;

import com.reconciliation.case_management.entity.ReconciliationCase;
import com.reconciliation.common.enums.CaseStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CaseRepository extends JpaRepository<ReconciliationCase, Long> {

    List<ReconciliationCase> findByStatus(CaseStatus status);

    long countByStatus(CaseStatus status);
}
