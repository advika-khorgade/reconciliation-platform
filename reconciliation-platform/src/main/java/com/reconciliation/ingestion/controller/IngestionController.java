package com.reconciliation.ingestion.controller;

import com.reconciliation.common.dto.ApiResponse;
import com.reconciliation.ingestion.dto.IngestionResponse;
import com.reconciliation.ingestion.service.IngestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/ingestion")
@RequiredArgsConstructor
public class IngestionController {

    private final IngestionService ingestionService;

    /**
     * Upload a CSV file to ingest transactions.
     * CSV format: date, amount, reference (with header row)
     */
    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<IngestionResponse>> upload(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Uploaded file is empty."));
        }
        IngestionResponse result = ingestionService.ingestCsv(file);
        return ResponseEntity.ok(ApiResponse.ok("File ingested successfully.", result));
    }
}
