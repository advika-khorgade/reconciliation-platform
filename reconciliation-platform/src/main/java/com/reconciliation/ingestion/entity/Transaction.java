package com.reconciliation.ingestion.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Represents a financial transaction ingested from a CSV file.
 */
@Entity
@Table(name = "transactions")
@Data
@NoArgsConstructor
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate transactionDate;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal amount;

    @Column(nullable = false, length = 255)
    private String reference;

    /** Name of the CSV file this transaction was loaded from */
    @Column(nullable = false)
    private String sourceFile;

    /** Whether this record has been normalized */
    @Column(nullable = false)
    private boolean normalized = false;

    public Transaction(LocalDate transactionDate, BigDecimal amount, String reference, String sourceFile) {
        this.transactionDate = transactionDate;
        this.amount = amount;
        this.reference = reference;
        this.sourceFile = sourceFile;
    }
}
