package com.reconciliation.auth.dto;

import com.reconciliation.auth.enums.Role;
import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
    private Role role; // optional, defaults to ANALYST
}
