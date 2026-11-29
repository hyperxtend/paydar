package com.paydar.portal;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Mirrors the browser's PushSubscription.toJSON() shape. */
public record PushSubscriptionRequest(
        @NotBlank
        @Size(max = 2048)
        @Pattern(regexp = "^https://.+", message = "must be an https push service URL")
        String endpoint,

        @NotNull @Valid
        Keys keys
) {
    public record Keys(
            @NotBlank @Size(max = 255) String p256dh,
            @NotBlank @Size(max = 255) String auth
    ) {}
}
