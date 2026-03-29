package com.reconciliation.matching.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class MatchingSummaryDto {
    private int totalPairsEvaluated;
    private int exactMatches;
    private int fuzzyMatches;
    private int noMatches;
}
