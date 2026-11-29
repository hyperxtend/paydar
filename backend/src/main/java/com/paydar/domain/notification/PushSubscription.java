package com.paydar.domain.notification;

import com.paydar.domain.client.Client;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

/** A browser/device that a client opted in to receive Web Push reminders on. */
@Entity
@Table(name = "push_subscriptions")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PushSubscription {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", nullable = false)
    private Client client;

    /** Push service URL (FCM, Mozilla, Apple…) — unique per browser subscription. */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String endpoint;

    /** Browser's ECDH public key (base64url). */
    @Column(nullable = false)
    private String p256dh;

    /** Browser's auth secret (base64url). */
    @Column(nullable = false)
    private String auth;

    @Column(name = "user_agent", length = 512)
    private String userAgent;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @Column(name = "last_used_at")
    private Instant lastUsedAt;
}
