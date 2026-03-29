package com.reconciliation.rules.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * User-defined matching tolerance rules per named profile.
 * e.g. "Payroll" profile with tighter amount tolerance.
 */
@Entity
@Table(name = "reconciliation_rules")
@Data
@NoArgsConstructor
public class ReconciliationRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String profileName;

    /** Amount tolerance as a percentage, e.g. 2.0 = ±2% */
    @Column(nullable = false)
    private double amountTolerancePercent = 2.0;

    /** Date tolerance in days */
    @Column(nullable = false)
    private int dateToleranceDays = 2;

    /** Minimum reference similarity score (0-100) to consider fuzzy */
    @Column(nullable = false)
    private int referenceSimilarityThreshold = 70;

    /** Composite score below which a case is auto-created */
    @Column(nullable = false)
    private int caseCreationThreshold = 70;

    @Column(length = 500)
    private String description;

    public ReconciliationRule(String profileName, double amountTol, int dateTol, int refThreshold, int caseThreshold, String desc) {
        this.profileName = profileName;
        this.amountTolerancePercent = amountTol;
        this.dateToleranceDays = dateTol;
        this.referenceSimilarityThreshold = refThreshold;
        this.caseCreationThreshold = caseThreshold;
        this.description = desc;
    }
}
