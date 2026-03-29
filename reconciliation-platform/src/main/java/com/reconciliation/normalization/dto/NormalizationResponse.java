package com.reconciliation.normalization.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * Response DTO for normalization run results.
 */
@Data
@AllArgsConstructor
public class NormalizationResponse {
    private int processedCount;
    private String message;
}
