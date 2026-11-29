package com.paydar.config;

import nl.martijndwars.webpush.Encoding;
import nl.martijndwars.webpush.Notification;
import nl.martijndwars.webpush.PushService;
import org.apache.http.client.methods.HttpPost;
import org.bouncycastle.util.BigIntegers;
import org.junit.jupiter.api.Test;

import java.security.KeyPairGenerator;
import java.security.SecureRandom;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;

class WebPushConfigTest {

    private final WebPushConfig config = new WebPushConfig();
    private final Base64.Encoder b64 = Base64.getUrlEncoder().withoutPadding();

    @Test
    void generatesUsableVapidKeysWhenNoneConfigured() throws Exception {
        WebPushConfig.VapidKeys keys = config.vapidKeys("", "");

        // 65-byte uncompressed P-256 point and 32-byte scalar
        assertThat(Base64.getUrlDecoder().decode(keys.publicKey())).hasSize(65).startsWith((byte) 0x04);
        assertThat(Base64.getUrlDecoder().decode(keys.privateKey())).hasSize(32);

        PushService service = config.pushService(keys, "mailto:test@paydar.local");
        HttpPost post = service.preparePost(fakeBrowserNotification(), Encoding.AES128GCM);

        assertThat(post.getURI().toString()).startsWith("https://push.example.com/");
        assertThat(post.getFirstHeader("Authorization").getValue())
                .startsWith("vapid t=")
                .contains("k=" + keys.publicKey());
        assertThat(post.getFirstHeader("Content-Encoding").getValue()).isEqualTo("aes128gcm");
        assertThat(post.getFirstHeader("Urgency").getValue()).isEqualTo("high");
    }

    @Test
    void usesConfiguredKeysVerbatim() throws Exception {
        WebPushConfig.VapidKeys generated = config.vapidKeys("", "");

        WebPushConfig.VapidKeys configured =
                config.vapidKeys(" " + generated.publicKey() + " ", generated.privateKey());

        assertThat(configured).isEqualTo(generated);
    }

    /** Simulates what a browser's PushManager.subscribe() hands back. */
    private Notification fakeBrowserNotification() throws Exception {
        KeyPairGenerator gen = KeyPairGenerator.getInstance("EC");
        gen.initialize(new ECGenParameterSpec("secp256r1"));
        ECPublicKey pub = (ECPublicKey) gen.generateKeyPair().getPublic();

        byte[] point = new byte[65];
        point[0] = 0x04;
        System.arraycopy(BigIntegers.asUnsignedByteArray(32, pub.getW().getAffineX()), 0, point, 1, 32);
        System.arraycopy(BigIntegers.asUnsignedByteArray(32, pub.getW().getAffineY()), 0, point, 33, 32);

        byte[] auth = new byte[16];
        new SecureRandom().nextBytes(auth);

        return Notification.builder()
                .endpoint("https://push.example.com/send/abc123")
                .userPublicKey(b64.encodeToString(point))
                .userAuth(b64.encodeToString(auth))
                .payload("{\"title\":\"hi\"}")
                .ttl(60)
                .urgency(nl.martijndwars.webpush.Urgency.HIGH)
                .build();
    }
}
