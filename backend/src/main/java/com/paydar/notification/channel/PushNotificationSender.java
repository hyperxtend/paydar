package com.paydar.notification.channel;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.paydar.common.Money;
import com.paydar.domain.invoice.Invoice;
import com.paydar.domain.invoice.InvoiceStatus;
import com.paydar.domain.notification.Notification;
import com.paydar.domain.notification.NotificationChannel;
import com.paydar.domain.notification.NotificationRepository;
import com.paydar.domain.notification.NotificationStatus;
import com.paydar.domain.notification.PushSubscription;
import com.paydar.domain.notification.PushSubscriptionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import nl.martijndwars.webpush.Encoding;
import nl.martijndwars.webpush.PushService;
import nl.martijndwars.webpush.Urgency;
import org.apache.http.HttpResponse;
import org.apache.http.util.EntityUtils;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Web Push to every device the invoice's client opted in from (via the public invoice page).
 * Expired subscriptions (404/410 from the push service) are pruned as we go.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class PushNotificationSender implements NotificationSender {

    /** How long the push service should hold the message for an offline device. */
    private static final int TTL_SECONDS = 24 * 60 * 60;

    private final PushService pushService;
    private final PushSubscriptionRepository subscriptionRepository;
    private final NotificationRepository notificationRepository;
    private final ObjectMapper objectMapper;

    @Override
    public NotificationChannel channel() {
        return NotificationChannel.PUSH;
    }

    @Override
    public void send(Notification notification) {
        Invoice invoice = notification.getInvoice();
        List<PushSubscription> subscriptions =
                subscriptionRepository.findAllByClientId(invoice.getClient().getId());

        if (subscriptions.isEmpty()) {
            notification.setStatus(NotificationStatus.SKIPPED);
            notification.setErrorMessage("Client hasn't enabled reminders on any device yet");
            notificationRepository.save(notification);
            return;
        }

        try {
            String payload = objectMapper.writeValueAsString(buildPayload(invoice));
            int delivered = 0;
            List<String> errors = new ArrayList<>();

            for (PushSubscription sub : subscriptions) {
                try {
                    int status = deliver(sub, payload);
                    if (status >= 200 && status < 300) {
                        delivered++;
                        sub.setLastUsedAt(Instant.now());
                        subscriptionRepository.save(sub);
                    } else if (status == 404 || status == 410) {
                        // Browser unsubscribed or the subscription expired — forget it
                        subscriptionRepository.delete(sub);
                        log.info("Pruned expired push subscription {} for client {}", sub.getId(), invoice.getClient().getId());
                    } else {
                        errors.add("push service returned HTTP " + status);
                    }
                } catch (Exception e) {
                    errors.add(e.getMessage());
                }
            }

            notification.setRecipient("%d of %d device%s".formatted(
                    delivered, subscriptions.size(), subscriptions.size() == 1 ? "" : "s"));

            if (delivered > 0) {
                notification.setStatus(NotificationStatus.SENT);
                notification.setSentAt(Instant.now());
                log.info("Push sent for invoice {} to {} device(s)", invoice.getNumber(), delivered);
            } else if (errors.isEmpty()) {
                notification.setStatus(NotificationStatus.SKIPPED);
                notification.setErrorMessage("All of the client's push subscriptions had expired");
            } else {
                notification.setStatus(NotificationStatus.FAILED);
                notification.setErrorMessage(String.join("; ", errors));
                log.error("Push failed for invoice {}: {}", invoice.getNumber(), errors);
            }

        } catch (Exception e) {
            notification.setStatus(NotificationStatus.FAILED);
            notification.setErrorMessage(e.getMessage());
            log.error("Failed to send push for invoice {}: {}", invoice.getNumber(), e.getMessage());
        }

        notificationRepository.save(notification);
    }

    private int deliver(PushSubscription sub, String payload) throws Exception {
        var push = nl.martijndwars.webpush.Notification.builder()
                .endpoint(sub.getEndpoint())
                .userPublicKey(sub.getP256dh())
                .userAuth(sub.getAuth())
                .payload(payload)
                .ttl(TTL_SECONDS)
                .urgency(Urgency.HIGH)
                .build();

        HttpResponse response = pushService.send(push, Encoding.AES128GCM);
        int status = response.getStatusLine().getStatusCode();
        if (response.getEntity() != null) {
            EntityUtils.consumeQuietly(response.getEntity());
        }
        return status;
    }

    private Map<String, Object> buildPayload(Invoice invoice) {
        String amount = Money.format(invoice.getBalanceDue(), invoice.getCurrency());
        String org    = invoice.getOrganisation().getName();

        String title = invoice.getStatus() == InvoiceStatus.OVERDUE
                ? "Payment overdue: " + invoice.getNumber()
                : "Payment reminder: " + invoice.getNumber();
        String body = invoice.getStatus() == InvoiceStatus.OVERDUE
                ? "%s from %s was due %s. Tap to view and pay.".formatted(amount, org, invoice.getDueDate())
                : "%s from %s is due %s. Tap to view.".formatted(amount, org, invoice.getDueDate());

        return Map.of(
                "title", title,
                "body",  body,
                "url",   "/invoice/" + invoice.getShareToken(),
                "tag",   "invoice-" + invoice.getId()
        );
    }
}
