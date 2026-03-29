package com.reconciliation.auth.enums;

public enum Role {
    ADMIN,    // full access + user management
    ANALYST,  // can run matching, manage cases
    VIEWER    // read-only dashboard access
}
