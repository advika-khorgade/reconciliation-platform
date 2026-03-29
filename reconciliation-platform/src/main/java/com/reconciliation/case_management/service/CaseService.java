package com.reconciliation.case_management.service;

import com.reconciliation.case_management.dto.CaseDto;
import com.reconciliation.case_management.entity.ReconciliationCase;
import com.reconciliation.case_management.repository.CaseRepository;
import com.reconciliation.common.enums.CaseStatus;
import com.reconciliation.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CaseService {

    private final CaseRepository caseRepository;

    /** Called by MatchingService to auto-create a case for a mismatch */
    public void createCaseForMismatch(Long transactionId, String reason) {
        ReconciliationCase newCase = new ReconciliationCase(transactionId,
                "Auto-created: " + reason);
        caseRepository.save(newCase);
        log.info("Case created for transaction {}", transactionId);
    }

    public List<CaseDto> getAllCases() {
        return caseRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public CaseDto assignCase(Long caseId, String assignedTo) {
        ReconciliationCase c = findOrThrow(caseId);
        c.setAssignedTo(assignedTo);
        if (c.getStatus() == CaseStatus.OPEN) {
            c.setStatus(CaseStatus.INVESTIGATING);
        }
        return toDto(caseRepository.save(c));
    }

    @Transactional
    public CaseDto updateStatus(Long caseId, CaseStatus status) {
        ReconciliationCase c = findOrThrow(caseId);
        c.setStatus(status);
        return toDto(caseRepository.save(c));
    }

    @Transactional
    public CaseDto addComment(Long caseId, String comment) {
        ReconciliationCase c = findOrThrow(caseId);
        String existing = c.getComments() == null ? "" : c.getComments() + "\n";
        c.setComments(existing + comment);
        return toDto(caseRepository.save(c));
    }

    private ReconciliationCase findOrThrow(Long id) {
        return caseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found with id: " + id));
    }

    private CaseDto toDto(ReconciliationCase c) {
        return new CaseDto(c.getId(), c.getTransactionId(), c.getStatus(),
                c.getAssignedTo(), c.getComments(), c.getCreatedAt());
    }
}
