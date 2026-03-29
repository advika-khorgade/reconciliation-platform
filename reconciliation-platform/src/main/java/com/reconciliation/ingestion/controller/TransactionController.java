package com.reconciliation.ingestion.controller;

import com.reconciliation.common.dto.ApiResponse;
import com.reconciliation.ingestion.entity.Transaction;
import com.reconciliation.ingestion.repository.TransactionRepository;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.PrintWriter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionRepository transactionRepository;

    /** Paginated, filterable transaction search */
    @GetMapping
    public ResponseEntity<ApiResponse<Page<Transaction>>> search(
            @RequestParam(required = false) String sourceFile,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo,
            @RequestParam(required = false) BigDecimal minAmount,
            @RequestParam(required = false) BigDecimal maxAmount,
            @RequestParam(required = false) String reference,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        PageRequest pr = PageRequest.of(page, size, Sort.by("transactionDate").descending());
        Page<Transaction> result = transactionRepository.search(
                sourceFile, dateFrom, dateTo, minAmount, maxAmount, reference, pr);
        return ResponseEntity.ok(ApiResponse.ok("Transactions retrieved.", result));
    }

    /** Get distinct source file names for filter dropdown */
    @GetMapping("/sources")
    public ResponseEntity<ApiResponse<List<String>>> getSources() {
        return ResponseEntity.ok(ApiResponse.ok("Sources retrieved.",
                transactionRepository.findDistinctSourceFileBy()));
    }

    /** Export transactions to CSV */
    @GetMapping("/export")
    public void exportCsv(
            @RequestParam(required = false) String sourceFile,
            HttpServletResponse response) throws IOException {
        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"transactions.csv\"");
        PrintWriter writer = response.getWriter();
        writer.println("id,date,amount,reference,sourceFile,normalized");
        PageRequest pr = PageRequest.of(0, Integer.MAX_VALUE, Sort.by("transactionDate").descending());
        transactionRepository.search(sourceFile, null, null, null, null, null, pr)
                .forEach(t -> writer.printf("%d,%s,%s,%s,%s,%b%n",
                        t.getId(), t.getTransactionDate(), t.getAmount(),
                        t.getReference(), t.getSourceFile(), t.isNormalized()));
        writer.flush();
    }
}
