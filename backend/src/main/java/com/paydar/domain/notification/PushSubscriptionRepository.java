package com.paydar.domain.notification;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PushSubscriptionRepository extends JpaRepository<PushSubscription, UUID> {

    List<PushSubscription> findAllByClientId(UUID clientId);

    Optional<PushSubscription> findByEndpoint(String endpoint);

    long deleteByEndpointAndClientId(String endpoint, UUID clientId);
}
