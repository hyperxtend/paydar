package com.paydar.audit;

import com.paydar.common.ClientIp;
import com.paydar.domain.user.User;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.List;
import java.util.UUID;

/**
 * Records who did what. Entries are handed to {@link AuditLogWriter}, which saves them once the
 * caller's transaction commits, so an action that rolls back is never logged as done.
 */
@Service
@RequiredArgsConstructor
public class AuditService {

    private final ApplicationEventPublisher events;
    private final AuditLogRepository        auditLogRepository;

    /** An action by a signed-in user. */
    public void record(User actor, AuditAction action, String resourceType, UUID resourceId, String detail) {
        publish(AuditLog.builder()
                .organisationId(actor.getOrganisation().getId())
                .actorId(actor.getId())
                .actorEmail(actor.getEmail())
                .action(action)
                .resourceType(resourceType)
                .resourceId(resourceId.toString())
                .detail(detail));
    }

    /** An action with no user behind it, e.g. a nightly job or a Stripe webhook. */
    public void recordSystem(UUID organisationId, AuditAction action, String resourceType, UUID resourceId, String detail) {
        publish(AuditLog.builder()
                .organisationId(organisationId)
                .action(action)
                .resourceType(resourceType)
                .resourceId(resourceId.toString())
                .detail(detail));
    }

    /**
     * A rejected sign-in. Has no actorId because nobody proved who they are; organisationId is set
     * when the email belongs to an account, so that organisation's admins can see the attempt.
     */
    public void recordFailedLogin(String email, UUID organisationId, String detail) {
        publish(AuditLog.builder()
                .organisationId(organisationId)
                .actorEmail(truncate(email, 255))
                .action(AuditAction.LOGIN_FAILED)
                .detail(detail));
    }

    public List<AuditLogResponse> findByOrganisation(UUID organisationId, int page, int size) {
        return auditLogRepository
                .findByOrganisationIdOrderByCreatedAtDesc(organisationId, PageRequest.of(page, size))
                .map(AuditLogResponse::from)
                .getContent();
    }

    /** Reads IP and browser here because the request is gone by the time the entry is written. */
    private void publish(AuditLog.AuditLogBuilder entry) {
        if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes) {
            HttpServletRequest request = attributes.getRequest();
            entry.ipAddress(truncate(ClientIp.of(request), 45))
                 .userAgent(truncate(request.getHeader("User-Agent"), 500));
        }
        events.publishEvent(entry.build());
    }

    private static String truncate(String value, int maxLength) {
        return value == null || value.length() <= maxLength ? value : value.substring(0, maxLength);
    }
}
