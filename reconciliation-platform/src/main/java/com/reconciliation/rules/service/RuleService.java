package com.reconciliation.rules.service;

import com.reconciliation.rules.entity.ReconciliationRule;
import com.reconciliation.rules.repository.RuleRepository;
import com.reconciliation.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RuleService {

    private final RuleRepository ruleRepository;

    public List<ReconciliationRule> getAll() {
        return ruleRepository.findAll();
    }

    public ReconciliationRule create(ReconciliationRule rule) {
        if (ruleRepository.findByProfileNameIgnoreCase(rule.getProfileName()).isPresent()) {
            throw new IllegalArgumentException("Profile '" + rule.getProfileName() + "' already exists.");
        }
        return ruleRepository.save(rule);
    }

    public ReconciliationRule update(Long id, ReconciliationRule updated) {
        ReconciliationRule existing = ruleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rule not found: " + id));
        existing.setProfileName(updated.getProfileName());
        existing.setAmountTolerancePercent(updated.getAmountTolerancePercent());
        existing.setDateToleranceDays(updated.getDateToleranceDays());
        existing.setReferenceSimilarityThreshold(updated.getReferenceSimilarityThreshold());
        existing.setCaseCreationThreshold(updated.getCaseCreationThreshold());
        existing.setDescription(updated.getDescription());
        return ruleRepository.save(existing);
    }

    public void delete(Long id) {
        ruleRepository.deleteById(id);
    }

    public ReconciliationRule getByProfile(String profile) {
        return ruleRepository.findByProfileNameIgnoreCase(profile)
                .orElseThrow(() -> new ResourceNotFoundException("Rule profile not found: " + profile));
    }
}
