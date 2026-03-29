package com.reconciliation.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * Summary metrics for the reconciliation platform.
 */
@Data
@AllArgsConstructor
public class AnalyticsSummaryDto {
    private long totalTransactions;
    private long normalizedTransactions;
    private long exactMatches;
    private long fuzzyMatches;
    private long noMatches;
    private long totalCases;
    private long openCases;
    private long resolvedCases;
    private double matchPercentage;
}
