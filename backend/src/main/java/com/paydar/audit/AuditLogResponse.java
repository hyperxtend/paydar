package com.paydar.audit;

import java.time.Instant;
import java.util.UUID;

public record AuditLogResponse(
        UUID        id,
        AuditAction action,
        String      actorEmail,
        String      resourceType,
        String      resourceId,
        String      detail,
        String      ipAddress,
        Instant     createdAt
) {
    public static AuditLogResponse from(AuditLog log) {
        return new AuditLogResponse(
                log.getId(),
                log.getAction(),
                log.getActorEmail(),
                log.getResourceType(),
                log.getResourceId(),
                log.getDetail(),
                log.getIpAddress(),
                log.getCreatedAt()
        );
    }
}
