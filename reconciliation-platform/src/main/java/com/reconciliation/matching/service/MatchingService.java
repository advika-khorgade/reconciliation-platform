package com.reconciliation.matching.service;

import com.reconciliation.audit.service.AuditService;
import com.reconciliation.case_management.service.CaseService;
import com.reconciliation.common.enums.MatchType;
import com.reconciliation.ingestion.entity.Transaction;
import com.reconciliation.ingestion.repository.TransactionRepository;
import com.reconciliation.matching.dto.MatchingSummaryDto;
import com.reconciliation.matching.entity.MatchResult;
import com.reconciliation.matching.repository.MatchResultRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Core reconciliation logic.
 *
 * Strategy:
 * 1. Load all normalized transactions.
 * 2. Compare each unique pair (i, j) where i < j.
 * 3. Classify as EXACT, FUZZY, or NO_MATCH.
 * 4. Persist results and auto-create cases for mismatches.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MatchingService {

    private final TransactionRepository transactionRepository;
    private final MatchResultRepository matchResultRepository;
    private final CaseService caseService;
    private final AuditService auditService;

    @Value("${reconciliation.matching.amount-tolerance-percent:2.0}")
    private double amountTolerancePercent;

    @Value("${reconciliation.matching.date-tolerance-days:2}")
    private int dateToleranceDays;

    @Value("${reconciliation.matching.fuzzy-score-threshold:70}")
    private int fuzzyScoreThreshold;

    @Value("${reconciliation.case.auto-create-threshold:70}")
    private int caseAutoCreateThreshold;

    @Transactional
    public MatchingSummaryDto runMatching() {
        List<Transaction> transactions = transactionRepository.findByNormalizedTrue();

        if (transactions.size() < 2) {
            return new MatchingSummaryDto(0, 0, 0, 0);
        }

        List<MatchResult> results = new ArrayList<>();
        int exact = 0, fuzzy = 0, noMatch = 0;

        for (int i = 0; i < transactions.size(); i++) {
            for (int j = i + 1; j < transactions.size(); j++) {
                Transaction t1 = transactions.get(i);
                Transaction t2 = transactions.get(j);

                // Skip already-matched pairs
                if (matchResultRepository.existsByTransaction1IdAndTransaction2Id(t1.getId(), t2.getId())) {
                    continue;
                }

                MatchResult result = evaluate(t1, t2);
                results.add(result);

                switch (result.getMatchType()) {
                    case EXACT -> exact++;
                    case FUZZY -> fuzzy++;
                    case NO_MATCH -> noMatch++;
                }

                // Auto-create a case if score is below threshold
                if (result.getMatchScore() < caseAutoCreateThreshold) {
                    caseService.createCaseForMismatch(t1.getId(), result.getExplanation());
                }
            }
        }

        matchResultRepository.saveAll(results);
        log.info("Matching complete: exact={}, fuzzy={}, noMatch={}", exact, fuzzy, noMatch);
        auditService.log("MATCHING", "MATCH_RUN",
                String.format("Evaluated %d pairs: %d exact, %d fuzzy, %d no-match",
                        results.size(), exact, fuzzy, noMatch));
        return new MatchingSummaryDto(results.size(), exact, fuzzy, noMatch);
    }

    /**
     * Evaluates a pair of transactions and returns a MatchResult.
     */
    private MatchResult evaluate(Transaction t1, Transaction t2) {
        StringBuilder explanation = new StringBuilder();

        // --- Amount check ---
        boolean amountExact = t1.getAmount().compareTo(t2.getAmount()) == 0;
        boolean amountFuzzy = false;
        if (!amountExact) {
            BigDecimal tolerance = t1.getAmount().abs()
                    .multiply(BigDecimal.valueOf(amountTolerancePercent / 100.0));
            amountFuzzy = t1.getAmount().subtract(t2.getAmount()).abs().compareTo(tolerance) <= 0;
        }

        // --- Date check ---
        long daysDiff = Math.abs(t1.getTransactionDate().toEpochDay() - t2.getTransactionDate().toEpochDay());
        boolean dateExact = daysDiff == 0;
        boolean dateFuzzy = daysDiff <= dateToleranceDays;

        // --- Reference check ---
        int refScore = LevenshteinUtil.similarityScore(t1.getReference(), t2.getReference());
        boolean refExact = refScore == 100;
        boolean refFuzzy = refScore >= fuzzyScoreThreshold;

        // --- Determine match type and score ---
        if (amountExact && dateExact && refExact) {
            explanation.append("Exact match: amount, date, and reference all match.");
            return new MatchResult(t1.getId(), t2.getId(), 100, MatchType.EXACT, explanation.toString());
        }

        // Build fuzzy score (weighted: amount 40%, date 30%, reference 30%)
        int amountScore = amountExact ? 100 : (amountFuzzy ? 60 : 0);
        int dateScore = dateExact ? 100 : (dateFuzzy ? (int) (100 - (daysDiff * 20)) : 0);
        int compositeScore = (int) (amountScore * 0.4 + dateScore * 0.3 + refScore * 0.3);

        explanation.append(String.format(
                "Amount: %s (score=%d), Date diff: %d days (score=%d), Reference similarity: %d%%.",
                amountExact ? "exact" : amountFuzzy ? "within tolerance" : "mismatch",
                amountScore, daysDiff, dateScore, refScore));

        if (compositeScore >= fuzzyScoreThreshold && (amountFuzzy || amountExact) && (dateFuzzy || dateExact) && refFuzzy) {
            return new MatchResult(t1.getId(), t2.getId(), compositeScore, MatchType.FUZZY, explanation.toString());
        }

        return new MatchResult(t1.getId(), t2.getId(), compositeScore, MatchType.NO_MATCH, explanation.toString());
    }
}
