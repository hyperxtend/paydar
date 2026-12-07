package com.paydar.notification;

import com.paydar.audit.AuditService;
import com.paydar.domain.invoice.Invoice;
import com.paydar.domain.invoice.InvoiceRepository;
import com.paydar.domain.invoice.InvoiceStatus;
import com.paydar.domain.notification.NotificationRepository;
import com.paydar.domain.notification.NotificationRuleRepository;
import com.paydar.domain.organisation.Organisation;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class NotificationServiceTest {

    /** 00:05 on 8 December in Johannesburg, which is still 7 December in UTC. */
    private static final Instant JUST_AFTER_MIDNIGHT_SAST = Instant.parse("2026-12-07T22:05:00Z");

    @Test
    void invoiceDueYesterdayLocallyTurnsOverdue() {
        assertThat(statusAfterOverdueCheck("Africa/Johannesburg")).isEqualTo(InvoiceStatus.OVERDUE);
    }

    @Test
    void invoiceIsNotOverdueWhileItsDueDateIsStillToday() {
        assertThat(statusAfterOverdueCheck("America/New_York")).isEqualTo(InvoiceStatus.SENT);
    }

    private InvoiceStatus statusAfterOverdueCheck(String timezone) {
        Invoice invoice = Invoice.builder()
                .id(UUID.randomUUID())
                .organisation(Organisation.builder().id(UUID.randomUUID()).build())
                .number("INV-1")
                .status(InvoiceStatus.SENT)
                .dueDate(LocalDate.of(2026, 12, 7))
                .build();
        InvoiceRepository invoices = mock(InvoiceRepository.class);
        when(invoices.findAll()).thenReturn(List.of(invoice));

        new NotificationService(invoices, mock(NotificationRuleRepository.class), mock(NotificationRepository.class),
                List.of(), mock(AuditService.class), Clock.fixed(JUST_AFTER_MIDNIGHT_SAST, ZoneId.of(timezone)))
                .detectAndMarkOverdue();

        return invoice.getStatus();
    }
}
