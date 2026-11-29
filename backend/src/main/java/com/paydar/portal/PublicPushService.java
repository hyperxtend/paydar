package com.paydar.portal;

import com.paydar.domain.client.Client;
import com.paydar.domain.notification.PushSubscription;
import com.paydar.domain.notification.PushSubscriptionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Lets a client opt a device in/out of push reminders from the public invoice page.
 * The share token proves which client the device belongs to.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PublicPushService {

    private static final int MAX_USER_AGENT = 512;

    private final PublicInvoiceService       publicInvoiceService;
    private final PushSubscriptionRepository subscriptionRepository;

    @Transactional
    public void subscribe(UUID shareToken, PushSubscriptionRequest request, String userAgent) {
        Client client = publicInvoiceService.findInvoiceByToken(shareToken).getClient();

        // Same browser re-subscribing (or moving to another client's link) — update in place
        PushSubscription sub = subscriptionRepository.findByEndpoint(request.endpoint())
                .orElseGet(PushSubscription::new);

        sub.setClient(client);
        sub.setEndpoint(request.endpoint());
        sub.setP256dh(request.keys().p256dh());
        sub.setAuth(request.keys().auth());
        sub.setUserAgent(userAgent == null ? null
                : userAgent.substring(0, Math.min(userAgent.length(), MAX_USER_AGENT)));

        subscriptionRepository.save(sub);
        log.info("Push subscription saved for client {}", client.getId());
    }

    @Transactional
    public void unsubscribe(UUID shareToken, String endpoint) {
        Client client = publicInvoiceService.findInvoiceByToken(shareToken).getClient();
        subscriptionRepository.deleteByEndpointAndClientId(endpoint, client.getId());
    }
}
