package com.reconciliation.matching.controller;

import com.reconciliation.common.dto.ApiResponse;
import com.reconciliation.common.enums.MatchType;
import com.reconciliation.ingestion.entity.Transaction;
import com.reconciliation.ingestion.repository.TransactionRepository;
import com.reconciliation.matching.dto.MatchingSummaryDto;
import com.reconciliation.matching.entity.MatchResult;
import com.reconciliation.matching.repository.MatchResultRepository;
import com.reconciliation.matching.service.MatchingService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/matching")
@RequiredArgsConstructor
public class MatchingController {

    private final MatchingService matchingService;
    private final MatchResultRepository matchResultRepository;
    private final TransactionRepository transactionRepository;

    @PostMapping("/run")
    public ResponseEntity<ApiResponse<MatchingSummaryDto>> run() {
        MatchingSummaryDto summary = matchingService.runMatching();
        return ResponseEntity.ok(ApiResponse.ok("Matching run complete.", summary));
    }

    /** Paginated list of all match results */
    @GetMapping("/results")
    public ResponseEntity<ApiResponse<Page<MatchResult>>> getResults(
            @RequestParam(required = false) String matchType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pr = PageRequest.of(page, size, Sort.by("id").descending());
        Page<MatchResult> results = matchType != null
                ? matchResultRepository.findByMatchType(MatchType.valueOf(matchType.toUpperCase()), pr)
                : matchResultRepository.findAll(pr);
        return ResponseEntity.ok(ApiResponse.ok("Results retrieved.", results));
    }

    /** Drilldown: get both transactions for a match result side-by-side */
    @GetMapping("/results/{id}/drilldown")
    public ResponseEntity<ApiResponse<Map<String, Object>>> drilldown(@PathVariable Long id) {
        MatchResult mr = matchResultRepository.findById(id)
                .orElseThrow(() -> new com.reconciliation.common.exception.ResourceNotFoundException("Match result not found: " + id));
        Transaction t1 = transactionRepository.findById(mr.getTransaction1Id())
                .orElse(null);
        Transaction t2 = transactionRepository.findById(mr.getTransaction2Id())
                .orElse(null);
        return ResponseEntity.ok(ApiResponse.ok("Drilldown retrieved.", Map.of(
                "matchResult", mr,
                "transaction1", t1 != null ? t1 : Map.of(),
                "transaction2", t2 != null ? t2 : Map.of()
        )));
    }
}
