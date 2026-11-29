-- Web Push subscriptions — one row per browser/device a client opted in from.
-- Clients don't log in, so they subscribe from the public invoice page (share-token gated)
-- and the subscription is tied to the invoice's client.

CREATE TABLE push_subscriptions (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id    UUID         NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    endpoint     TEXT         NOT NULL,
    p256dh       VARCHAR(255) NOT NULL,
    auth         VARCHAR(255) NOT NULL,
    user_agent   VARCHAR(512),
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    last_used_at TIMESTAMPTZ
);

-- The push service endpoint uniquely identifies a browser subscription
CREATE UNIQUE INDEX idx_push_subscriptions_endpoint  ON push_subscriptions (endpoint);
CREATE INDEX        idx_push_subscriptions_client_id ON push_subscriptions (client_id);
