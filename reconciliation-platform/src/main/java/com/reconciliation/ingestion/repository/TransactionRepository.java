package com.reconciliation.ingestion.repository;

import com.reconciliation.ingestion.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByNormalizedFalse();
    List<Transaction> findByNormalizedTrue();
    long countByNormalizedTrue();

    /** Paginated search with optional filters */
    @Query("SELECT t FROM Transaction t WHERE " +
           "(:sourceFile IS NULL OR t.sourceFile = :sourceFile) AND " +
           "(:dateFrom IS NULL OR t.transactionDate >= :dateFrom) AND " +
           "(:dateTo IS NULL OR t.transactionDate <= :dateTo) AND " +
           "(:minAmount IS NULL OR t.amount >= :minAmount) AND " +
           "(:maxAmount IS NULL OR t.amount <= :maxAmount) AND " +
           "(:reference IS NULL OR LOWER(t.reference) LIKE LOWER(CONCAT('%',:reference,'%')))")
    Page<Transaction> search(
            @Param("sourceFile") String sourceFile,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo,
            @Param("minAmount") BigDecimal minAmount,
            @Param("maxAmount") BigDecimal maxAmount,
            @Param("reference") String reference,
            Pageable pageable);

    List<String> findDistinctSourceFileBy();
}
