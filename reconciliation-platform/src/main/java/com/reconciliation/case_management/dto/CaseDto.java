package com.reconciliation.case_management.dto;

import com.reconciliation.common.enums.CaseStatus;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class CaseDto {
    private Long id;
    private Long transactionId;
    private CaseStatus status;
    private String assignedTo;
    private String comments;
    private LocalDateTime createdAt;
}
