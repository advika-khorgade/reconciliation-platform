package com.reconciliation.case_management.controller;

import com.reconciliation.case_management.dto.CaseDto;
import com.reconciliation.case_management.entity.ReconciliationCase;
import com.reconciliation.case_management.repository.CaseRepository;
import com.reconciliation.case_management.service.CaseService;
import com.reconciliation.common.dto.ApiResponse;
import com.reconciliation.common.enums.CaseStatus;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

@RestController
@RequestMapping("/api/cases")
@RequiredArgsConstructor
public class CaseController {

    private final CaseService caseService;
    private final CaseRepository caseRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CaseDto>>> getAllCases() {
        return ResponseEntity.ok(ApiResponse.ok("Cases retrieved successfully.", caseService.getAllCases()));
    }

    @PostMapping("/{id}/assign")
    public ResponseEntity<ApiResponse<CaseDto>> assignCase(@PathVariable Long id, @RequestParam String assignedTo) {
        return ResponseEntity.ok(ApiResponse.ok("Case assigned successfully.", caseService.assignCase(id, assignedTo)));
    }

    @PostMapping("/{id}/status")
    public ResponseEntity<ApiResponse<CaseDto>> updateStatus(@PathVariable Long id, @RequestParam CaseStatus status) {
        return ResponseEntity.ok(ApiResponse.ok("Case status updated.", caseService.updateStatus(id, status)));
    }

    @PostMapping("/{id}/comment")
    public ResponseEntity<ApiResponse<CaseDto>> addComment(@PathVariable Long id, @RequestParam String comment) {
        return ResponseEntity.ok(ApiResponse.ok("Comment added.", caseService.addComment(id, comment)));
    }

    /** Export all cases to CSV */
    @GetMapping("/export")
    public void exportCsv(HttpServletResponse response) throws IOException {
        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"cases.csv\"");
        PrintWriter writer = response.getWriter();
        writer.println("id,transactionId,status,assignedTo,createdAt,comments");
        caseRepository.findAll().forEach(c -> writer.printf("%d,%d,%s,%s,%s,\"%s\"%n",
                c.getId(), c.getTransactionId(), c.getStatus(),
                c.getAssignedTo() != null ? c.getAssignedTo() : "",
                c.getCreatedAt(),
                c.getComments() != null ? c.getComments().replace("\"", "'") : ""));
        writer.flush();
    }
}
