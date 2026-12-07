package com.paydar.audit;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

/** Saves audit entries in the background, after the action they describe has committed. */
@Component
@RequiredArgsConstructor
public class AuditLogWriter {

    private final AuditLogRepository auditLogRepository;

    /** fallbackExecution: sign-in has no transaction, so its entries are written straight away. */
    @Async
    @TransactionalEventListener(fallbackExecution = true)
    public void write(AuditLog entry) {
        auditLogRepository.save(entry);
    }
}
