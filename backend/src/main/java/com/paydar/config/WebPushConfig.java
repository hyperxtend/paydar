package com.paydar.config;

import lombok.extern.slf4j.Slf4j;
import nl.martijndwars.webpush.PushService;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.util.BigIntegers;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;

import java.security.GeneralSecurityException;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Security;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.util.Base64;

/**
 * Web Push (VAPID) setup.
 *
 * Set VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY in any real environment — generate a pair with
 *   npx web-push generate-vapid-keys
 * If they're missing (local dev), a throwaway pair is generated at startup. Subscriptions
 * made against that pair stop working after a restart, so devices must re-subscribe.
 */
@Configuration
@Slf4j
public class WebPushConfig {

    /** Base64url-encoded VAPID keys, as served to browsers and used to sign push requests. */
    public record VapidKeys(String publicKey, String privateKey) {}

    static {
        if (Security.getProvider(BouncyCastleProvider.PROVIDER_NAME) == null) {
            Security.addProvider(new BouncyCastleProvider());
        }
    }

    @Bean
    public VapidKeys vapidKeys(@Value("${app.push.vapid-public-key:}") String publicKey,
                               @Value("${app.push.vapid-private-key:}") String privateKey)
            throws GeneralSecurityException {
        if (StringUtils.hasText(publicKey) && StringUtils.hasText(privateKey)) {
            return new VapidKeys(publicKey.trim(), privateKey.trim());
        }
        log.warn("VAPID keys not configured — generated a temporary pair. Push subscriptions will "
                + "break on restart; set VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY to keep them.");
        return generate();
    }

    @Bean
    public PushService pushService(VapidKeys keys,
                                   @Value("${app.push.subject}") String subject)
            throws GeneralSecurityException {
        return new PushService(keys.publicKey(), keys.privateKey(), subject);
    }

    private static VapidKeys generate() throws GeneralSecurityException {
        KeyPairGenerator generator = KeyPairGenerator.getInstance("EC");
        generator.initialize(new ECGenParameterSpec("secp256r1"));
        KeyPair pair = generator.generateKeyPair();

        ECPublicKey  pub  = (ECPublicKey)  pair.getPublic();
        ECPrivateKey priv = (ECPrivateKey) pair.getPrivate();

        // Uncompressed point: 0x04 || X || Y (65 bytes) — the format PushManager.subscribe expects
        byte[] point = new byte[65];
        point[0] = 0x04;
        System.arraycopy(BigIntegers.asUnsignedByteArray(32, pub.getW().getAffineX()), 0, point, 1, 32);
        System.arraycopy(BigIntegers.asUnsignedByteArray(32, pub.getW().getAffineY()), 0, point, 33, 32);

        Base64.Encoder b64 = Base64.getUrlEncoder().withoutPadding();
        return new VapidKeys(
                b64.encodeToString(point),
                b64.encodeToString(BigIntegers.asUnsignedByteArray(32, priv.getS())));
    }
}
