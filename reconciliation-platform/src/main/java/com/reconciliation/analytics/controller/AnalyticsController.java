package com.reconciliation.analytics.controller;

import com.reconciliation.analytics.dto.AnalyticsSummaryDto;
import com.reconciliation.analytics.service.AnalyticsService;
import com.reconciliation.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    /**
     * Returns a summary of reconciliation metrics.
     */
    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<AnalyticsSummaryDto>> getSummary() {
        AnalyticsSummaryDto summary = analyticsService.getSummary();
        return ResponseEntity.ok(ApiResponse.ok("Analytics summary retrieved.", summary));
    }
}
