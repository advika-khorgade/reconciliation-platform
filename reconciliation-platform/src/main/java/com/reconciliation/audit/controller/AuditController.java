package com.reconciliation.audit.controller;

import com.reconciliation.audit.entity.AuditLog;
import com.reconciliation.audit.service.AuditService;
import com.reconciliation.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
public class AuditController {

    private final AuditService auditService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<AuditLog>>> getLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String category) {
        return ResponseEntity.ok(ApiResponse.ok("Audit logs retrieved.",
                auditService.getLogs(page, size, category)));
    }
}
