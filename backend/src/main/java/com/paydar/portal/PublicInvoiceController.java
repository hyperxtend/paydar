package com.paydar.portal;

import com.paydar.config.WebPushConfig;
import com.paydar.pdf.InvoicePdfService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;

/**
 * Unauthenticated client-portal endpoints.
 * Access is gated by the per-invoice share token (a UUID) which is unguessable.
 *
 * Endpoints:
 *   GET /api/v1/public/invoices/{token}        → invoice summary JSON
 *   GET /api/v1/public/invoices/{token}/pdf    → PDF download stream
 *   GET /api/v1/public/invoices/push/vapid-public-key       → VAPID key for PushManager.subscribe
 *   POST/DELETE /api/v1/public/invoices/{token}/push-subscription → device opt-in / opt-out
 *
 * These paths are explicitly whitelisted in SecurityConfig.
 */
@RestController
@RequestMapping("/v1/public/invoices")
@RequiredArgsConstructor
public class PublicInvoiceController {

    private final PublicInvoiceService  publicInvoiceService;
    private final InvoicePdfService     invoicePdfService;
    private final PublicPushService     publicPushService;
    private final WebPushConfig.VapidKeys vapidKeys;

    /** Returns the public invoice view — enough for a client to review and pay. */
    @GetMapping("/{token}")
    public ResponseEntity<PublicInvoiceResponse> getByToken(@PathVariable UUID token) {
        return ResponseEntity.ok(publicInvoiceService.findByToken(token));
    }

    /** Streams the PDF. No auth required — token acts as the access credential. */
    @GetMapping("/{token}/pdf")
    public void downloadPdf(@PathVariable UUID token, HttpServletResponse response) throws IOException {
        var invoice = publicInvoiceService.findInvoiceByToken(token);
        String filename = "invoice-" + invoice.getNumber().replaceAll("[^a-zA-Z0-9\\-]", "_") + ".pdf";
        response.setContentType("application/pdf");
        response.setHeader("Content-Disposition", "attachment; filename=\"" + filename + "\"");
        invoicePdfService.generate(invoice, response.getOutputStream());
    }

    // ── Web Push opt-in (client's device) ────────────────────────────────────

    /** VAPID public key the browser needs for PushManager.subscribe(). */
    @GetMapping("/push/vapid-public-key")
    public ResponseEntity<Map<String, String>> vapidPublicKey() {
        return ResponseEntity.ok(Map.of("publicKey", vapidKeys.publicKey()));
    }

    /** Registers this device to get reminders for the invoice's client. */
    @PostMapping("/{token}/push-subscription")
    public ResponseEntity<Void> subscribe(@PathVariable UUID token,
                                          @Valid @RequestBody PushSubscriptionRequest request,
                                          @RequestHeader(value = "User-Agent", required = false) String userAgent) {
        publicPushService.subscribe(token, request, userAgent);
        return ResponseEntity.noContent().build();
    }

    /** Stops reminders on this device. */
    @DeleteMapping("/{token}/push-subscription")
    public ResponseEntity<Void> unsubscribe(@PathVariable UUID token, @RequestParam String endpoint) {
        publicPushService.unsubscribe(token, endpoint);
        return ResponseEntity.noContent().build();
    }
}
