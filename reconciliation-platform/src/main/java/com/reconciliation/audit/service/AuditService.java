package com.reconciliation.audit.service;

import com.reconciliation.audit.entity.AuditLog;
import com.reconciliation.audit.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository repo;

    /** Log an action — call this from any service */
    public void log(String category, String action, String description) {
        String user = currentUser();
        repo.save(new AuditLog(category, action, description, user));
    }

    public Page<AuditLog> getLogs(int page, int size, String category) {
        PageRequest pr = PageRequest.of(page, size);
        if (category != null && !category.isBlank()) {
            return repo.findByCategoryOrderByTimestampDesc(category.toUpperCase(), pr);
        }
        return repo.findAllByOrderByTimestampDesc(pr);
    }

    private String currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) return auth.getName();
        return "system";
    }
}
