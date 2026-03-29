package com.reconciliation.case_management.entity;

import com.reconciliation.common.enums.CaseStatus;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Represents a mismatch case that requires investigation or resolution.
 */
@Entity
@Table(name = "reconciliation_cases")
@Data
@NoArgsConstructor
public class ReconciliationCase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long transactionId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CaseStatus status = CaseStatus.OPEN;

    private String assignedTo;

    @Column(length = 2000)
    private String comments;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public ReconciliationCase(Long transactionId, String comments) {
        this.transactionId = transactionId;
        this.comments = comments;
        this.status = CaseStatus.OPEN;
        this.createdAt = LocalDateTime.now();
    }
}
