package com.reconciliation.matching.dto;

import com.reconciliation.common.enums.MatchType;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class MatchResultDto {
    private Long id;
    private Long transaction1Id;
    private Long transaction2Id;
    private int matchScore;
    private MatchType matchType;
    private String explanation;
}
