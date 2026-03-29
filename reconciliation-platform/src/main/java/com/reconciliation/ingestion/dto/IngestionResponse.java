package com.reconciliation.ingestion.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * Response DTO returned after a CSV ingestion operation.
 */
@Data
@AllArgsConstructor
public class IngestionResponse {
    private int totalRecords;
    private int successfulRecords;
    private int failedRecords;
    private String sourceFile;
}
