package com.reconciliation.rules.controller;

import com.reconciliation.common.dto.ApiResponse;
import com.reconciliation.rules.entity.ReconciliationRule;
import com.reconciliation.rules.service.RuleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rules")
@RequiredArgsConstructor
public class RuleController {

    private final RuleService ruleService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ReconciliationRule>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("Rules retrieved.", ruleService.getAll()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ReconciliationRule>> create(@RequestBody ReconciliationRule rule) {
        return ResponseEntity.ok(ApiResponse.ok("Rule created.", ruleService.create(rule)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ReconciliationRule>> update(
            @PathVariable Long id, @RequestBody ReconciliationRule rule) {
        return ResponseEntity.ok(ApiResponse.ok("Rule updated.", ruleService.update(id, rule)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        ruleService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Rule deleted.", null));
    }
}
