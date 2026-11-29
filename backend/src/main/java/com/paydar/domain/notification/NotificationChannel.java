package com.paydar.domain.notification;

public enum NotificationChannel {
    EMAIL,
    SMS,
    IN_APP,
    WHATSAPP,
    /** Web Push to the client's opted-in devices (see PushSubscription). */
    PUSH
}
