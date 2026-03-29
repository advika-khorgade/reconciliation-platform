package com.reconciliation.audit.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Immutable audit record for every significant action in the system.
 */
@Entity
@Table(name = "audit_logs")
@Data
@NoArgsConstructor
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Category: INGESTION, NORMALIZATION, MATCHING, CASE, AUTH */
    @Column(nullable = false, length = 50)
    private String category;

    /** Short action name e.g. FILE_UPLOADED, MATCH_RUN, CASE_ASSIGNED */
    @Column(nullable = false, length = 100)
    private String action;

    /** Human-readable description */
    @Column(length = 1000)
    private String description;

    /** Who performed the action (email or "system") */
    @Column(length = 150)
    private String performedBy;

    @Column(nullable = false)
    private LocalDateTime timestamp = LocalDateTime.now();

    public AuditLog(String category, String action, String description, String performedBy) {
        this.category = category;
        this.action = action;
        this.description = description;
        this.performedBy = performedBy;
        this.timestamp = LocalDateTime.now();
    }
}
