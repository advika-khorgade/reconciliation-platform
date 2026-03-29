package com.reconciliation.matching.entity;

import com.reconciliation.common.enums.MatchType;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Stores the result of matching two transactions.
 */
@Entity
@Table(name = "match_results")
@Data
@NoArgsConstructor
public class MatchResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long transaction1Id;

    @Column(nullable = false)
    private Long transaction2Id;

    /** Score from 0 (no match) to 100 (perfect match) */
    @Column(nullable = false)
    private int matchScore;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MatchType matchType;

    /** Human-readable explanation of why these transactions matched or didn't */
    @Column(length = 1000)
    private String explanation;

    public MatchResult(Long t1Id, Long t2Id, int score, MatchType type, String explanation) {
        this.transaction1Id = t1Id;
        this.transaction2Id = t2Id;
        this.matchScore = score;
        this.matchType = type;
        this.explanation = explanation;
    }
}
