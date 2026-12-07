package com.paydar.mfa;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.paydar.audit.AuditService;
import com.paydar.domain.user.User;
import com.paydar.domain.user.UserRepository;
import com.warrenstrange.googleauth.GoogleAuthenticator;
import org.junit.jupiter.api.RepeatedTest;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class MfaServiceTest {

    /** Repeated because the codes are random: short values used to crash roughly 4 in 10 enrolments. */
    @RepeatedTest(50)
    void confirmingEnrolmentReturnsEightFullLengthBackupCodes() {
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(encoder.encode(any())).thenReturn("hash");
        MfaService service = new MfaService(mock(UserRepository.class), encoder, new ObjectMapper(),
                mock(AuditService.class));
        String secret = "JBSWY3DPEHPK3PXP";
        User user = User.builder().mfaSecret(secret).build();

        List<String> codes = service.confirmEnrol(user, new GoogleAuthenticator().getTotpPassword(secret));

        assertThat(codes).hasSize(8).allMatch(code -> code.matches("[0-9A-F]{8}"));
        assertThat(user.isMfaEnabled()).isTrue();
    }
}
