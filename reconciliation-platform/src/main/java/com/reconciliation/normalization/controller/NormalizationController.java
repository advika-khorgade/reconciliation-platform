package com.reconciliation.normalization.controller;

import com.reconciliation.common.dto.ApiResponse;
import com.reconciliation.normalization.dto.NormalizationResponse;
import com.reconciliation.normalization.service.NormalizationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/normalization")
@RequiredArgsConstructor
public class NormalizationController {

    private final NormalizationService normalizationService;

    /**
     * Trigger normalization of all un-normalized transactions.
     */
    @PostMapping("/run")
    public ResponseEntity<ApiResponse<NormalizationResponse>> run() {
        NormalizationResponse result = normalizationService.normalize();
        return ResponseEntity.ok(ApiResponse.ok("Normalization run complete.", result));
    }
}
