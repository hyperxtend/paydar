package com.paydar.notification;

import com.paydar.domain.client.Client;
import com.paydar.domain.client.ClientRepository;
import com.paydar.domain.invoice.Invoice;
import com.paydar.domain.invoice.InvoiceRepository;
import com.paydar.domain.invoice.InvoiceStatus;
import com.paydar.domain.notification.*;
import com.paydar.domain.organisation.Organisation;
import com.paydar.domain.organisation.OrganisationRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class NotificationDispatchTest {

    @Autowired NotificationService        notificationService;
    @Autowired OrganisationRepository     organisations;
    @Autowired ClientRepository           clients;
    @Autowired InvoiceRepository          invoices;
    @Autowired NotificationRuleRepository rules;
    @Autowired Clock                      clock;

    @Test
    void ruleSendsOnlyOncePerDay() {
        LocalDate today = LocalDate.now(clock);
        Organisation org = organisations.save(Organisation.builder().name("Org").build());
        Client client = clients.save(Client.builder().organisation(org).name("Acme").email("a@acme.test").build());
        Invoice invoice = invoices.save(Invoice.builder()
                .organisation(org).client(client).number("INV-1").status(InvoiceStatus.SENT)
                .issueDate(today.minusDays(7)).dueDate(today)
                .build());
        rules.save(NotificationRule.builder()
                .organisation(org).name("Due today").triggerDaysOffset(0)
                .channels(Set.of(NotificationChannel.IN_APP)).active(true)
                .build());

        notificationService.dispatchScheduledNotifications();
        notificationService.dispatchScheduledNotifications();

        assertThat(notificationService.findByInvoice(invoice.getId(), org.getId())).hasSize(1);
    }
}
