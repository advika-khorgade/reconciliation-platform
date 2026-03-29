package com.reconciliation.normalization.service;

import com.reconciliation.audit.service.AuditService;
import com.reconciliation.ingestion.entity.Transaction;
import com.reconciliation.ingestion.repository.TransactionRepository;
import com.reconciliation.normalization.dto.NormalizationResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Normalizes raw transaction data:
 * - Trims and lowercases reference strings
 * - Rounds amounts to 2 decimal places
 * - Marks records as normalized to avoid re-processing
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NormalizationService {

    private final TransactionRepository transactionRepository;
    private final AuditService auditService;

    @Transactional
    public NormalizationResponse normalize() {
        List<Transaction> pending = transactionRepository.findByNormalizedFalse();

        if (pending.isEmpty()) {
            return new NormalizationResponse(0, "No transactions pending normalization.");
        }

        for (Transaction tx : pending) {
            // Normalize reference: trim whitespace and lowercase
            if (tx.getReference() != null) {
                tx.setReference(tx.getReference().trim().toLowerCase());
            }

            // Round amount to 2 decimal places using HALF_UP rounding
            if (tx.getAmount() != null) {
                tx.setAmount(tx.getAmount().setScale(2, RoundingMode.HALF_UP));
            }

            // Date is already a LocalDate — format is inherently consistent
            tx.setNormalized(true);
        }

        transactionRepository.saveAll(pending);
        log.info("Normalized {} transactions.", pending.size());
        auditService.log("NORMALIZATION", "NORMALIZATION_RUN",
                pending.size() + " transactions normalized");
        return new NormalizationResponse(pending.size(), "Normalization completed successfully.");
    }
}
