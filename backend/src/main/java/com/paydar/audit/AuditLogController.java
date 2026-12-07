package com.paydar.audit;

import com.paydar.domain.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Read-only, ADMIN only (see SecurityConfig). There is deliberately no way to change or delete entries. */
@RestController
@RequestMapping("/v1/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private static final int MAX_PAGE_SIZE = 100;

    private final AuditService auditService;

    /** GET /api/v1/audit-logs?page=0&size=50 — the organisation's audit log, newest first */
    @GetMapping
    public ResponseEntity<List<AuditLogResponse>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(auditService.findByOrganisation(
                user.getOrganisation().getId(),
                Math.max(page, 0),
                Math.clamp(size, 1, MAX_PAGE_SIZE)));
    }
}
