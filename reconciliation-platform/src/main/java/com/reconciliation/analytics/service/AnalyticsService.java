package com.reconciliation.analytics.service;

import com.reconciliation.analytics.dto.AnalyticsSummaryDto;
import com.reconciliation.case_management.repository.CaseRepository;
import com.reconciliation.common.enums.CaseStatus;
import com.reconciliation.common.enums.MatchType;
import com.reconciliation.ingestion.repository.TransactionRepository;
import com.reconciliation.matching.repository.MatchResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final TransactionRepository transactionRepository;
    private final MatchResultRepository matchResultRepository;
    private final CaseRepository caseRepository;

    public AnalyticsSummaryDto getSummary() {
        long total = transactionRepository.count();
        long normalized = transactionRepository.countByNormalizedTrue();

        long exact = matchResultRepository.countByMatchType(MatchType.EXACT);
        long fuzzy = matchResultRepository.countByMatchType(MatchType.FUZZY);
        long noMatch = matchResultRepository.countByMatchType(MatchType.NO_MATCH);

        long totalCases = caseRepository.count();
        long openCases = caseRepository.countByStatus(CaseStatus.OPEN);
        long resolvedCases = caseRepository.countByStatus(CaseStatus.RESOLVED);

        long totalPairs = exact + fuzzy + noMatch;
        double matchPct = totalPairs == 0 ? 0.0
                : Math.round(((double) (exact + fuzzy) / totalPairs) * 10000.0) / 100.0;

        return new AnalyticsSummaryDto(total, normalized, exact, fuzzy, noMatch,
                totalCases, openCases, resolvedCases, matchPct);
    }
}
